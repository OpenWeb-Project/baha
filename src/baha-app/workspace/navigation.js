export const groups = [
  {
    name: "Knowledge",
    icon: "book",
    home: "documents",
    columns: [
      ["Content", "Documents", "Whiteboards", "Prototypes"],
      ["Knowledge base", "Management"],
      ["Methodology", "Frameworks"],
    ],
  },
  {
    name: "Strategy",
    icon: "strategy",
    home: "goals",
    columns: [
      ["Foundation", "Overview", "Vision", "Models", "Positioning"],
      ["Market", "Personas", "Competitors"],
      ["Imperatives", "Goals", "Initiatives"],
    ],
  },
  {
    name: "Releases",
    icon: "release",
    home: "gantt",
    columns: [["", "Gantt", "Retrospective"]],
  },
  {
    name: "Ideas",
    icon: "idea",
    home: "overview",
    columns: [
      [
        "Ideas",
        "Overview",
        "Board",
        "Themes",
        "Prioritization",
        "List",
        "Chart",
      ],
      ["People", "Segments", "Organizations", "Contacts"],
      ["Research", "Salesforce", "Polls", "Interviews"],
    ],
  },
  {
    name: "Features",
    icon: "feature",
    home: "board",
    columns: [["", "Board", "Prioritization", "List", "User story map"]],
  },
  {
    name: "Roadmaps",
    icon: "roadmap",
    home: "starter",
    columns: [
      ["Library", "Overview", "Dashboards", "Presentations"],
      [
        "Roadmaps",
        "Starter",
        "Features",
        "Now, Next, Later",
        "Strategy",
        "Portfolio",
        "Custom",
      ],
      ["Analytics", "List", "Pivot", "Chart", "Value"],
    ],
  },
];
export const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
export const routes = groups.flatMap((g) =>
  g.columns.flatMap(([title, ...items]) =>
    [
      ...(g.name === "Ideas" && ["People", "Research"].includes(title)
        ? [title]
        : []),
      ...items,
    ].map((label) => ({
      group: g.name,
      label,
      key: slug(g.name) + "/" + slug(label),
    })),
  ),
);
routes.push(
  ...["inbox", "slackish", "tessera"].map((name, i) => ({
    group: "Agent",
    label: ["Agent inbox", "Slackish", "Tessera"][i],
    key: "agent/" + name,
  })),
  { group: "Personal", label: "My work", key: "personal/my-work" },
  { group: "Personal", label: "AI assistant", key: "personal/ai-assistant" },
);
export function currentRoute() {
  if (/^\/ideas\/ideas\//.test(location.pathname)) return "ideas/list";
  if (/^\/features\//.test(location.pathname)) return "features/list";
  if (/^\/releases\//.test(location.pathname)) return "releases/gantt";
  const key = location.pathname
    .replace(/^\/workspace\//, "")
    .replace(/\/$/, "");
  return routes.find((r) => r.key === key)?.key || "features/board";
}
const reviewViews = new Set([
  "features/board",
  "ideas/board",
  "releases/gantt",
  "roadmaps/starter",
  "roadmaps/features",
  "roadmaps/strategy",
  "roadmaps/portfolio",
  "roadmaps/now-next-later",
  "roadmaps/custom",
  "roadmaps/list",
  "roadmaps/pivot",
]);
export const supportsReviewFilter = (route) => reviewViews.has(route);
export const needsReviewEnabled = () =>
  new URLSearchParams(location.search).get("needsReview") === "1";
export function setNeedsReview(enabled) {
  const url = new URL(location.href);
  if (enabled) url.searchParams.set("needsReview", "1");
  else url.searchParams.delete("needsReview");
  if (url.href === location.href) return;
  history.replaceState(history.state, "", url);
  window.dispatchEvent(new Event("record-navigation"));
}
export function workspaceURL(key) {
  return (
    "/workspace/" +
    key +
    (supportsReviewFilter(key) && needsReviewEnabled() ? "?needsReview=1" : "")
  );
}
export function go(key) {
  if (!routes.some((r) => r.key === key)) return;
  const url = workspaceURL(key);
  if (location.pathname + location.search !== url)
    history.pushState({}, "", url);
  window.dispatchEvent(new Event("workspace-route"));
}

const recordPaths = {
  Feature: "/features/",
  Idea: "/ideas/ideas/",
  Release: "/releases/",
};
export const recordURL = (type, id) =>
  recordPaths[type] + encodeURIComponent(id);
export function recordLocation() {
  const full = location.pathname.match(
    /^\/(features|ideas\/ideas|releases)\/(DEMO-(?:I-|R-)?\d+)\/?$/,
  );
  const params = new URLSearchParams(location.search);
  return {
    id: full?.[2] || params.get("record"),
    proposals: !full && params.get("recordTab") === "proposals",
    full: Boolean(full),
  };
}
export function drawerURL(id, tab) {
  const url = new URL(location.href);
  url.searchParams.set("record", id);
  if (tab === "proposals") url.searchParams.set("recordTab", tab);
  else url.searchParams.delete("recordTab");
  return url;
}
export function setDrawerTab(id, tab) {
  const url = drawerURL(id, tab);
  if (url.href === location.href) return;
  history.replaceState(history.state, "", url);
  window.dispatchEvent(new Event("record-navigation"));
}
export function showRecord(id, full = false, sequence, tab) {
  const type = id.startsWith("DEMO-I-")
    ? "Idea"
    : id.startsWith("DEMO-R-")
      ? "Release"
      : "Feature";
  const url = drawerURL(id, tab);
  if (full || recordLocation().full) {
    url.pathname = recordURL(type, id);
    url.search = "";
    url.hash = "";
  }
  if (url.href !== location.href) {
    history.pushState(
      {
        recordParent: location.pathname + location.search + location.hash,
        ...(Array.isArray(sequence) ? { reviewSequence: sequence } : {}),
      },
      "",
      url,
    );
    window.dispatchEvent(new Event("record-navigation"));
  }
}
export function closeRecord() {
  if (history.state?.recordParent) {
    history.back();
    return;
  }
  const url = new URL(location.href);
  if (recordLocation().full) url.pathname = "/workspace/" + currentRoute();
  url.searchParams.delete("record");
  url.searchParams.delete("recordTab");
  history.replaceState({}, "", url);
  window.dispatchEvent(new Event("record-navigation"));
}

export function stepDrawer(id, sequence = history.state?.reviewSequence, tab) {
  if (recordLocation().full || !sequence?.includes(id)) return;
  const url = drawerURL(id, tab);
  history.replaceState({ ...history.state, reviewSequence: sequence }, "", url);
  window.dispatchEvent(new Event("record-navigation"));
}

// Review-next replaces the drawer's history entry. Keep its undo target with
// that entry so it survives advancing and reloading, scoped to the same view.
export function rememberDrawerDecision(id, at) {
  history.replaceState(
    {
      ...history.state,
      drawerDecision: { id, at, sequence: history.state?.reviewSequence },
    },
    "",
  );
}
export function returnToProposal(event, keptNewerValue) {
  const { drawerDecision, ...state } = history.state;
  history.replaceState(
    {
      ...state,
      reviewSequence: drawerDecision.sequence,
      reopenedProposal: { id: event.id, keptNewerValue },
    },
    "",
    drawerURL(event.recordId, "proposals"),
  );
  window.dispatchEvent(new Event("record-navigation"));
}
export function takeReopenedProposal(events) {
  const target = history.state?.reopenedProposal;
  if (!target || !events.some((event) => event.id === target.id)) return;
  const { reopenedProposal, ...rest } = history.state;
  history.replaceState(rest, "");
  return reopenedProposal;
}
