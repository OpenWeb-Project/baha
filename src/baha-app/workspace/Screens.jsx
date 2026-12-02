import { handleTabArrow } from "../baha/tabNavigation";
import {
  useReviewFilter,
  ReviewEmpty,
  ReviewOrder,
} from "../baha/ReviewFilter";
import { AgentScreen } from "../baha/AgentScreen";
import React, { useEffect, useState } from "react";
import { Knowledge } from "./Knowledge";
import {
  Vision,
  Profile,
  Matrix,
  StrategyCanvas,
  StrategyOverview,
} from "./Strategy";
import { Feedback, RecordList, Rank } from "./Feedback";
import { ProposalCount } from "../baha/ProposalCount";
import { Gantt, Starter, FeatureRoadmap, Horizons } from "./Roadmaps";
import { useSpace, useLocal, ref, ws, Tag } from "./state";
import { Toolbar, Action, SearchInput, Table } from "./Chrome";
import { go, routes } from "./navigation";
import { I } from "../Icons";
import { Modal } from "../Panels";

function EmptyCollection({ route }) {
  const { create, list, open } = useSpace();
  const kind = route.endsWith("themes")
    ? "Theme"
    : route.endsWith("frameworks")
      ? "Framework"
      : "User story map";
  const d = ref(route);
  const title = d.headings[0][1],
    body = d.text
      .split("\n\n")
      .slice(1, 2)
      .join("")
      .replace("Learn more.", "")
      .trim();
  const rows = list(kind);
  return rows.length ? (
    <>
      <Toolbar
        title={kind === "Theme" ? "Themes" : kind + "s"}
        primary={"Add " + kind.toLowerCase()}
        onPrimary={() => create(kind, open)}
        tools={false}
      />
      <div className="ws-scroll ws-padding">
        <Table
          columns={["Name", "Status", "Workspace"]}
          rows={rows.map((r) => [r.name, r.status, ws])}
          onRow={(r) => open(rows.find((x) => x.name === r[0]))}
        />
      </div>
    </>
  ) : (
    <div className="ws-illustrated-empty">
      <img alt="" src={"/assets/workspace/" + d.images[0][1]} />
      <div>
        <h2>{title}</h2>
        <p>{body}</p>
        <button className="primary" onClick={() => create(kind, open)}>
          {kind === "Theme" ? "Create theme" : "Add " + kind.toLowerCase()}
        </button>
        {kind === "Theme" && (
          <button onClick={() => go("personal/ai-assistant")}>
            Find themes
          </button>
        )}
      </div>
    </div>
  );
}
function Retro({ route }) {
  const { releases, list, create, open } = useSpace();
  const [id, select] = useState("None"),
    [basis, setBasis] = useState("Records completed");
  const rows = list("Feature").filter(
    (r) => r.release === releases.find((x) => x.name === id)?.id,
  );
  return (
    <>
      <Toolbar title="Retrospective" route={route}>
        <Action
          label="Progress"
          options={["Progress", "Scope changes"]}
          onPick={setBasis}
        />
        <Action
          label={id}
          options={[
            "None",
            ...releases.filter((r) => !r.parking).map((r) => r.name),
          ]}
          onPick={select}
        />
        <Action
          label={"Based on: " + basis}
          options={["Records completed", "Product value"]}
          onPick={setBasis}
        />
      </Toolbar>
      {id === "None" ? (
        <div className="ws-empty">
          <I n="release" size={48} />
          <h2>Review release performance</h2>
          <p>
            Understand what the team accomplished vs what was planned. Analyze
            the impact of scope changes and adjust your plans as needed.
          </p>
          <button className="primary" onClick={() => create("Release")}>
            Plan a release
          </button>
        </div>
      ) : (
        <div className="ws-padding">
          <h2>
            <button
              onClick={() => open(list("Release").find((r) => r.name === id))}
            >
              {id}
            </button>
          </h2>
          <p>
            {rows.filter((r) => r.status === "Shipped").length} of {rows.length}{" "}
            features shipped
          </p>
          <Table
            columns={["Feature", "Status", "Product value"]}
            rows={rows.map((r) => [r.name, r.status, r.score])}
            onRow={(row) => open(rows.find((r) => r.name === row[0]))}
          />
        </div>
      )}
    </>
  );
}
function Upgrade({ route }) {
  const { info } = useSpace();
  const d = ref(route),
    h = d.headings.map((x) => x[1]);
  function description(index) {
    const tail = d.text.slice(d.text.indexOf(h[index]) + h[index].length);
    return tail
      .trim()
      .split(index === 0 ? "Try free" : "\n\n")[0]
      .trim();
  }
  const product = route.startsWith("knowledge")
    ? "Knowledge"
    : route.endsWith("interviews")
      ? "Discovery"
      : "Ideas";

  const target = {
    segments: "Analyze by segment",
    organizations: "Group by organization",
    contacts: "Manage contact details",
    salesforce: "Prioritize by revenue",
    polls: "Run feedback polls",
  }[route.split("/")[1]];
  const scroller = React.useRef(null);
  React.useLayoutEffect(() => {
    if (!target) return;
    const box = scroller.current;
    const el = Array.from(box.querySelectorAll("section")).find(
      (s) => s.dataset.topic === target,
    );
    if (el) box.scrollTop = el.offsetTop - 16;
  }, [target]);
  return (
    <>
      <article
        ref={scroller}
        data-anchored={target ? true : undefined}
        className={"ws-scroll ws-promo promo-" + product.toLowerCase()}
      >
        <div className="ws-hero">
          <div className="b-product-icon">
            <I
              n={
                product === "Knowledge"
                  ? "book"
                  : product === "Discovery"
                    ? "search"
                    : "idea"
              }
              size={44}
            />
          </div>
          <div>
            <h1>{h[0]}</h1>
            <p>{description(0)}</p>
            <button
              className="primary"
              onClick={() =>
                info(
                  "Try " + product,
                  "Trial activation is available through your live Baha account.",
                )
              }
            >
              Try free for 14 days
            </button>
            <br />
            <button
              className="ws-textlink"
              onClick={() =>
                info(
                  "Request a demo",
                  "Demo booking is available through your live Baha account.",
                )
              }
            >
              Request a demo
            </button>
          </div>
        </div>
        <header>
          <h1>{h[1]}</h1>
          <p>{description(1)}</p>
        </header>
        {h.slice(2).map((title, i) => (
          <section key={title} data-topic={title}>
            {d.images[i]?.[1] && (
              <img alt="" src={"/assets/workspace/" + d.images[i][1]} />
            )}
            <div>
              <h2>{title}</h2>
              <p>{description(i + 2)}</p>
            </div>
          </section>
        ))}
      </article>
      {target && (
        <aside className="ws-trial-strip">
          <div>
            <strong>Ready to get started?</strong>
            <p>
              Enable Baha Ideas Advanced functionality in your existing account
              today.
            </p>
          </div>
          <button
            onClick={() =>
              info(
                "Try Ideas",
                "Trial activation is available through your live Baha account.",
              )
            }
          >
            Try free for 14 days
          </button>
        </aside>
      )}
    </>
  );
}
function Library({ route }) {
  const { list, open, create, savedViews } = useSpace(),
    d = ref(route);
  const [examples, example] = useState(false),
    [q, setQ] = useState(""),
    [notice, setNotice] = useState(true),
    [table, setTable] = useState(false),
    [folder, setFolder] = useState("All");
  const title = d.headings[0][1],
    presentation = title === "Presentations",
    dashboard = title === "Dashboards",
    kind = presentation ? "Presentation" : dashboard ? "Dashboard" : "Report";
  const stored = list(kind);
  const sampleDecks = ref("roadmaps/presentations")
    .tables[0].slice(1)
    .map((r, i) => ({
      id: "DECK-" + i,
      name: r[2],
      type: "Presentation",
      description: r[7],
    }));
  let rows = [
    ...stored,
    ...(presentation
      ? sampleDecks
      : dashboard
        ? []
        : savedViews.map((v, i) => ({
            id: "VIEW-" + i,
            name: v.name,
            url: v.route,
            type: "Saved view",
          }))),
  ];
  if (examples)
    rows = [
      ...rows,
      ...routes
        .filter(
          (r) =>
            ["roadmaps", "ideas", "features"].includes(r.key.split("/")[0]) &&
            ![
              "Overview",
              "Dashboards",
              "Presentations",
              "People",
              "Research",
              "Contacts",
              "Segments",
              "Organizations",
              "Interviews",
              "Salesforce",
              "Polls",
            ].includes(r.label),
        )
        .map((r) => ({
          id: r.key,
          name:
            r.label === "List"
              ? r.group + " list"
              : r.group + " " + r.label.toLowerCase(),
          type: "Report",
          url: r.key,
        })),
    ];
  if (["Favorites", "Shared with me"].includes(folder)) rows = [];
  rows = rows.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()));
  const launch = (r) => (r.url ? go(r.url) : open(r));
  return (
    <>
      <Toolbar
        title={title}
        primary={
          presentation
            ? "Create new presentation"
            : dashboard
              ? "Create new dashboard"
              : "Add"
        }
        onPrimary={() => create(kind, open)}
        tools={false}
      >
        <div onKeyDown={handleTabArrow} className="b-tabs b-view-tabs">
          {["Saved reports", "Example reports"].map((t, i) => (
            <button
              key={t}
              tabIndex={examples === !!i ? 0 : -1}
              aria-pressed={examples === !!i}
              onClick={() => example(!!i)}
            >
              {t}
            </button>
          ))}
        </div>
        <button onClick={() => setTable(!table)}>
          {table ? "Grid view" : "List view"}
        </button>
        <Action
          label="Created by: Any"
          options={["Any", "Rahul Singh"]}
          onPick={(s) => example(s === "Any")}
        />
        <SearchInput
          value={q}
          onChange={setQ}
          placeholder="Search saved reports"
        />
      </Toolbar>
      {notice && (
        <div className="ws-info">
          ⓘ　Improved Baha presentations are here. Everything you love — plus
          new capabilities like an AI assistant for building slides, slide-level
          comments, and speaker notes.
          <button aria-label="Dismiss" onClick={() => setNotice(false)}>
            ×
          </button>
        </div>
      )}
      <div className="ws-split">
        <aside className="ws-libraryside">
          <h4>⌂　Home</h4>
          {["Recents", "Favorites", "Shared with me", "All"].map((t) => (
            <button
              key={t}
              className={folder === t ? "active" : ""}
              onClick={() => setFolder(t)}
            >
              {t}
            </button>
          ))}
          {["Overview", "Dashboards", "Presentations"].map((t) => (
            <button key={t} onClick={() => go("roadmaps/" + t.toLowerCase())}>
              {t === "Overview" ? "Reports" : t}
            </button>
          ))}
          <h5>FOLDERS</h5>
        </aside>
        <div className="ws-scroll">
          {presentation && (
            <div className="ws-deckintro">
              <h3>{d.headings[1]?.[1]}</h3>
              <p>
                {d.text
                  .split(d.headings[1][1])[1]
                  ?.split("\n")
                  .filter(Boolean)
                  .slice(0, 2)
                  .join(" ")}
              </p>
            </div>
          )}
          {!rows.length ? (
            <div className="ws-empty">
              <h2>
                {dashboard
                  ? "No dashboards created"
                  : folder === "All"
                    ? "No views created"
                    : "No " + folder.toLowerCase() + " reports"}
              </h2>
              <p>
                {dashboard
                  ? "You have not created any dashboards yet."
                  : "You have not created views yet. Click Save on any report or roadmap view for your own future use or the Baha users."}
              </p>
              <button className="primary" onClick={() => create(kind, open)}>
                Create new {kind.toLowerCase()}
              </button>
            </div>
          ) : table || presentation ? (
            <Table
              columns={["Name", "Created by", "Report type"]}
              rows={rows.map((r) => [r.name, "Rahul Singh", r.type])}
              onRow={(r) => launch(rows.find((x) => x.name === r[0]))}
            />
          ) : (
            <div className="ws-librarygrid">
              {rows.map((r) => (
                <button key={r.id} onClick={() => launch(r)}>
                  <span>
                    <I
                      n={r.type === "Dashboard" ? "feature" : "roadmap"}
                      size={35}
                    />
                  </span>
                  {r.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
function ReportBuilder({ route }) {
  const review = useReviewFilter();
  const { list, open } = useSpace(),
    d = ref(route);
  const [config, setConfig] = useLocal("report-config-" + route, null),
    [editing, edit] = useState(false),
    [type, setType] = useState(config?.type || "Feature"),
    [field, setField] = useState(config?.field || "Status");
  const obj = route.endsWith("pivot")
    ? "pivot table"
    : route.endsWith("custom")
      ? "custom roadmap"
      : "chart";
  const values = config
    ? list(config.type).filter((r) => review.includes(r.id))
    : [];
  const counts = Object.entries(
    Object.groupBy(values, (r) =>
      config?.field === "Type" ? r.type : r.status || "Unspecified",
    ),
  );
  return (
    <>
      <Toolbar
        title={d.headings[0][1]}
        primary={
          "Create new " +
          (obj === "custom roadmap"
            ? "roadmap"
            : obj === "chart"
              ? "chart"
              : "report")
        }
        onPrimary={() => edit(true)}
        route={route}
      >
        <Action
          label="Visualize records in"
          options={["List", "Pivot", "Chart", "Custom"]}
          onPick={(s) => go("roadmaps/" + s.toLowerCase())}
        />
        <button onClick={() => edit(true)}>Edit data</button>
      </Toolbar>
      {!config ? (
        <div className="ws-empty">
          <img src={"/assets/workspace/" + d.images[0][1]} />
          <h2>{d.headings[1][1]}</h2>
          <p>
            Click the <strong>Configure {obj}</strong> button to get started.
          </p>
          <button className="primary" onClick={() => edit(true)}>
            Configure {obj}
          </button>
        </div>
      ) : (
        <div className="ws-scroll ws-padding">
          <h2>
            {config.type}s by {config.field.toLowerCase()}
          </h2>
          {review.enabled && (
            <ReviewOrder
              ids={counts.flatMap(([, rows]) => rows.map((r) => r.id))}
            />
          )}
          {review.enabled && !values.length && <ReviewEmpty />}
          {obj === "chart" ? (
            counts.map(([s, rows]) => (
              <div className="ws-barline" key={s}>
                <span>{s}</span>
                <i
                  style={{ width: (rows.length / values.length) * 60 + "%" }}
                />
                {rows.length}
              </div>
            ))
          ) : (
            <Table
              columns={[config.field, "Records"]}
              rows={counts.map(([s, rows]) => [
                s,
                rows.map((r) => r.name).join(", "),
              ])}
              render={(i, row) =>
                i === 0
                  ? row[0]
                  : counts
                      .find(([key]) => key === row[0])?.[1]
                      .map((r) => (
                        <span key={r.id} className="plan-report-item">
                          <button
                            className="ws-textlink"
                            onClick={() => open(r)}
                          >
                            {r.name}
                          </button>
                          <ProposalCount recordId={r.id} />
                        </span>
                      ))
              }
            />
          )}
        </div>
      )}
      {editing && (
        <Modal small title={"Configure " + obj} close={() => edit(false)}>
          <div className="simpleform">
            <label>
              Record type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                {["Feature", "Idea", "Initiative", "Goal"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Group by
              <select value={field} onChange={(e) => setField(e.target.value)}>
                <option>Status</option>
                <option>Type</option>
              </select>
            </label>
          </div>
          <footer>
            <button
              className="primary"
              onClick={() => {
                setConfig({ type, field });
                edit(false);
              }}
            >
              Apply
            </button>
          </footer>
        </Modal>
      )}
    </>
  );
}
function Value({ route }) {
  const [time, period] = useState("This month");
  return (
    <>
      <Toolbar title="Product value report" route={route}>
        <Action
          label={"Workspaces: " + ws}
          options={[ws]}
          onPick={() => period("This month")}
        />
        <Action
          label={"Time frame: " + time}
          options={["This month", "This quarter", "This year"]}
          onPick={period}
        />
      </Toolbar>
      <div className="ws-scroll light ws-padding">
        <h2>Value by delivery phase</h2>
        <div className="ws-metrics">
          {["Captured", "Added to roadmap", "Work started", "Delivered"].map(
            (x, i) => (
              <div key={x}>
                <b>{x} ⓘ</b>
                <h1>{i === 0 ? 41 : 0}</h1>
              </div>
            ),
          )}
        </div>
        <h2>Value delivered</h2>
        {["By initiative", "By release", "By segment", "By team"].map((n) => (
          <section className="ws-panel ws-value" key={n}>
            <h3>{n}</h3>
            <div className="ws-empty">
              <I n="roadmap" size={30} />
              <h2>No data available</h2>
              <p>No records match the selected filters.</p>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
function Personal({ route }) {
  const [answer, setAnswer] = useState(null);
  const { create, open, list, info } = useSpace();
  const [tab, select] = useState("Records"),
    [q, setQ] = useState("");
  if (route.endsWith("ai-assistant"))
    return (
      <>
        <div className="ws-ellebar">
          <I n="ai" />
          　Baha assistant
        </div>
        <section className="ws-elle">
          <div>
            <I n="ai" size={36} />
            <h3>What would you like to do?</h3>
            <button onClick={() => go("agent/inbox")}>
              Review incoming changes <span>→</span>
            </button>
            {[
              "Create a record",
              "Draft a document",
              "Build a report",
              "Explore the prompt library",
            ].map((s, i) => (
              <button
                key={s}
                onClick={() =>
                  i === 0
                    ? create("Feature")
                    : i === 1
                      ? go("knowledge/documents")
                      : i === 2
                        ? go("roadmaps/custom")
                        : info(
                            "Prompt library",
                            "Create a record · Draft a document · Build a report",
                          )
                }
              >
                {s}
                <span>→</span>
              </button>
            ))}
            {answer && (
              <section className="b-assistant-results" aria-live="polite">
                <h4>Workspace results for “{answer.query}”</h4>
                {answer.matches.length ? (
                  answer.matches.map(({ record }) => (
                    <button key={record.id} onClick={() => open(record)}>
                      <code>{record.id}</code> {record.name}
                    </button>
                  ))
                ) : (
                  <p>No matching records. Try a name, topic, or record ID.</p>
                )}
              </section>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const query = q.trim();
                if (!query) return;
                const words = query
                  .toLowerCase()
                  .split(/[^a-z0-9-]+/)
                  .filter(
                    (word) =>
                      word.length > 2 &&
                      ![
                        "the",
                        "find",
                        "show",
                        "about",
                        "can",
                        "you",
                        "what",
                        "are",
                        "for",
                        "from",
                        "with",
                      ].includes(word),
                  );
                const matches = [
                  "Feature",
                  "Idea",
                  "Release",
                  "Goal",
                  "Initiative",
                ]
                  .flatMap(list)
                  .map((record) => {
                    const label = (record.id + " " + record.name).toLowerCase();
                    const score = words.reduce(
                      (n, word) =>
                        n +
                        (label.includes(word)
                          ? 3
                          : (record.description || "")
                                .toLowerCase()
                                .includes(word)
                            ? 1
                            : 0),
                      0,
                    );
                    return { record, score };
                  })
                  .filter((item) => item.score > 0)
                  .sort((a, b) => b.score - a.score)
                  .slice(0, 5);
                setAnswer({ query, matches });
              }}
            >
              <textarea
                placeholder="Find workspace records by name, topic, or ID…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <footer>
                Local workspace{" "}
                <button aria-label="Submit prompt" disabled={!q.trim()}>
                  ↑
                </button>
              </footer>
            </form>
          </div>
        </section>
      </>
    );
  return (
    <>
      <Toolbar
        title="My work"
        primary="Add"
        onPrimary={() => create("To-do", open)}
        tools={false}
        search="Search my work"
        onSearch={setQ}
      />
      <div className="ws-split">
        <aside className="ws-libraryside">
          {[
            "Assistant",
            "Notifications",
            "Meetings",
            "To-dos",
            "Records",
            "Initiatives",
            "Releases",
            "Features",
            "Ideas",
            "Documents",
          ].map((t) => (
            <button
              key={t}
              className={tab === t ? "active" : ""}
              onClick={() =>
                t === "Assistant" ? go("personal/ai-assistant") : select(t)
              }
            >
              {t}
            </button>
          ))}
        </aside>
        <main className="ws-scroll ws-personal">
          <h1>{tab}</h1>
          {(tab === "Records"
            ? ["Features", "To-dos", "Initiatives", "Releases", "Ideas"]
            : [tab]
          ).map((t, i) => (
            <details key={t} open={i < 2}>
              <summary>{t}</summary>
              {t === "To-dos" && list("To-do").length ? (
                list("To-do")
                  .filter((x) => x.name.toLowerCase().includes(q.toLowerCase()))
                  .map((r) => (
                    <button key={r.id} onClick={() => open(r)}>
                      {r.name}
                    </button>
                  ))
              ) : (
                <p>No {t.toLowerCase()} are assigned to you.</p>
              )}
            </details>
          ))}
        </main>
      </div>
    </>
  );
}
export function WorkspaceScreen({ route }) {
  useEffect(() => {
    const h = document.querySelector(
      ".ws-content h1,.ws-content h2,.ws-side-title",
    );
    document.title =
      (h?.textContent.replace(/\s*[+«]+\s*$/, "") ||
        routes.find((r) => r.key === route)?.label ||
        "Workspace") + " | Baha";
  }, [route]);
  let page;
  const [g, s] = route.split("/");
  if (g === "agent") page = <AgentScreen section={s} />;
  else if (
    ["documents", "whiteboards", "prototypes"].includes(s) &&
    g === "knowledge"
  )
    page = <Knowledge route={route} />;
  else if (route === "strategy/overview") page = <StrategyOverview />;
  else if (s === "vision") page = <Vision route={route} />;
  else if (["goals", "initiatives"].includes(s) || route === "ideas/chart")
    page = (
      <Matrix
        route={route}
        kind={
          s === "goals" ? "Goal" : s === "initiatives" ? "Initiative" : "Idea"
        }
      />
    );
  else if (["models", "positioning"].includes(s))
    page = <StrategyCanvas route={route} />;
  else if (["personas", "competitors"].includes(s))
    page = <Profile route={route} />;
  else if (g === "ideas" && ["board", "overview"].includes(s))
    page = <Feedback route={route} />;
  else if (s === "list")
    page = (
      <RecordList route={route} kind={g === "features" ? "Feature" : "Idea"} />
    );
  else if (s === "prioritization")
    page = <Rank route={route} kind={g === "features" ? "Feature" : "Idea"} />;
  else if (["frameworks", "user-story-map", "themes"].includes(s))
    page = <EmptyCollection route={route} />;
  else if (["gantt", "portfolio", "strategy"].includes(s))
    page = <Gantt route={route} />;
  else if (s === "retrospective") page = <Retro route={route} />;
  else if (s === "starter") page = <Starter route={route} />;
  else if (route === "roadmaps/features")
    page = <FeatureRoadmap route={route} />;
  else if (s === "now-next-later") page = <Horizons route={route} />;
  else if (
    g === "roadmaps" &&
    ["overview", "dashboards", "presentations"].includes(s)
  )
    page = <Library route={route} />;
  else if (g === "roadmaps" && ["custom", "pivot", "chart"].includes(s))
    page = <ReportBuilder route={route} />;
  else if (s === "value") page = <Value route={route} />;
  else if (g === "personal") page = <Personal route={route} />;
  else page = <Upgrade route={route} />;
  return (
    <div className="ws-content" data-route={route}>
      {page}
    </div>
  );
}
