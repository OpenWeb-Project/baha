import { handleTabArrow } from "../baha/tabNavigation";
import React, { useEffect, useState } from "react";
import { I } from "../Icons";
import { colors, statuses, formatDate } from "../data";
import { RecordProposals } from "../baha/ProposalReview";
import { handleReviewShortcut } from "../baha/reviewShortcuts";
import { useIntake } from "../baha/intake";
import data from "./recordData.json";
import { ideaStates, statusColors, useSpace, ws } from "./state";
import {
  closeRecord,
  recordURL,
  showRecord,
  stepDrawer,
  setDrawerTab,
  go,
} from "./navigation";
import { Action } from "./Chrome";
import "./recordDetail.css";

const fieldsByType = {
  Idea: [
    "Status",
    "Workspace",
    "Created by",
    "Assigned to",
    "Watchers",
    "Categories",
    "Themes",
    "Product value",
    "Tags",
  ],
  Feature: [
    "Status",
    "Progress",
    "Type",
    "Release",
    "Assigned to",
    "Watchers",
    "Date range",
    "Goals",
    "Initiative",
    "Product value",
    "Tags",
  ],
  Release: [
    "Status",
    "Progress",
    "For workspace",
    "Owner",
    "Watchers",
    "Date range",
    "Release date (internal)",
    "Release date (external)",
    "Days to release",
    "Development started on",
    "Goals",
    "Initiatives",
  ],
};
const tabsByType = {
  Feature: [
    "Requirements",
    "Comments",
    "To-dos",
    "Related",
    "Research",
    "History",
  ],
  Idea: [
    "Votes",
    "Portals",
    "Comments",
    "To-dos",
    "Related",
    "Research",
    "History",
  ],
  Release: ["Phases", "Comments", "To-dos", "Related", "Research", "History"],
};
const releaseStates = [
  "Under consideration",
  "In development",
  "Ready to ship",
  "Shipped",
];
const initials = (name) =>
  name
    .replace(/\s*\[.*?\]/g, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0])
    .join("");

export function RecordDetail({ record: r, full, showProposals }) {
  const { list, find, put, open, ask, info, notify, create } = useSpace();
  const { events, pendingByRecord } = useIntake();
  const proposals = events.filter((event) => event.recordId === r.id);
  const pendingProposals = pendingByRecord.get(r.id) || 0;
  const source = data[r.id] || {},
    fields = source.fields || {};
  const feature = r.type === "Feature",
    idea = r.type === "Idea",
    release = r.type === "Release";
  const [localTab, setTab] = useState(
    full ? tabsByType[r.type][0] : "Overview",
  );
  const tab = showProposals ? "Proposals" : localTab;
  const [sidebar, showSidebar] = useState(false),
    [overview, showOverview] = useState(true);
  const [adding, setAdding] = useState(false),
    [entry, setEntry] = useState(""),
    [internal, setInternal] = useState(false);
  const [moveRelease, setMoveRelease] = useState(false);
  const createdBy = r.createdBy || fields["Created by"] || globalThis.__bahaUserName || "Workspace Member",
    created = r.created || (idea && r.date) || "Nov 27, 2026";
  const byline =
    source.byline ||
    "Created by " +
      createdBy +
      (idea && source.name && r.id !== "DEMO-I-1"
        ? " in Fredwin Cycling Ideas Portal"
        : "") +
      " on " +
      created;
  const status = r.status || fields.Status || "Under consideration";
  const statusColor =
    colors[statuses.indexOf(status)]?.[0] || statusColors[status] || "#ddd";
  const change = (patch) => put({ ...r, ...patch });
  const changeTab = (t) => {
    setTab(t === "Proposals" ? "Overview" : t);
    if (!full) setDrawerTab(r.id, t === "Proposals" ? "proposals" : undefined);
    setAdding(false);
    setEntry("");
  };
  const phases = r.phases ?? source.phases ?? [];
  const currentRelease = list("Release").find((x) => x.releaseId === r.release);
  const linkedFeatures = release
    ? list("Feature").filter((x) => x.release === r.releaseId)
    : [];
  const capturedLinks = (source.relations || []).filter(
    ([relationship]) => !(release && /^DEMO-\d+$/.test(relationship)),
  );
  const connections = [
    ...capturedLinks,
    ...linkedFeatures.map((f) => [f.id, f.name, f.status]),
    ...(r.related || []).map((id) => {
      const rel = find(id);
      return ["Relates to", id + " " + (rel?.name || ""), rel?.status || ""];
    }),
  ];
  const noteKey =
    idea && tab === "Comments"
      ? internal
        ? "Internal comments"
        : "Comments"
      : tab;
  const recordEntries = { ...source.entries, ...r.entries },
    entries = recordEntries[noteKey] || [];
  const tabs = full
    ? tabsByType[r.type].slice(0, idea ? 4 : 3)
    : [
        "Overview",
        "Proposals",
        ...tabsByType[r.type].filter((x) => x !== "History" || release),
      ];
  const count = (t) =>
    t === "Proposals"
      ? pendingProposals
      : t === "Votes"
        ? r.votes
        : t === "Phases"
          ? phases.length
          : t === "Related"
            ? connections.length
            : t === "Comments"
              ? (recordEntries.Comments?.length || 0) +
                (recordEntries["Internal comments"]?.length || 0)
              : r.entries?.[t]?.length;
  const titleText = r.id + " " + r.name;
  const copy = async () => {
    const url = location.origin + recordURL(r.type, r.id);
    try {
      await navigator.clipboard.writeText(url);
      notify("Link copied");
    } catch {
      info(
        "Record link",
        <input readOnly value={url} onFocus={(e) => e.target.select()} />,
      );
    }
  };
  useEffect(() => {
    if (!full) return;
    const previous = document.title;
    document.title = titleText + " | Baha";
    return () => {
      if (document.title === titleText + " | Baha") document.title = previous;
    };
  }, [full, titleText]);
  const name = (
    <h2
      role="textbox"
      aria-label={r.type + " name"}
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => {
        const name = e.currentTarget.textContent.trim();
        if (name && name !== r.name) change({ name });
        else e.currentTarget.textContent = r.name;
      }}
    >
      {r.name}
    </h2>
  );
  const badge = (
    <button className="rec-ref" onClick={copy} title="Copy record link">
      <i style={{ background: feature ? "#0769a9" : "#909090" }}>
        <I n={r.type.toLowerCase()} size={10} />
      </i>
      <b>{r.type}</b> <span>{r.id}</span>
      {feature && status === "Shipped" && <I n="check" />}
    </button>
  );
  const addEntry = (t) => {
    changeTab(t);
    setAdding(true);
  };
  const primary = feature ? (
    <Action
      label="Add"
      options={["Requirement", "Comment", "To-do"]}
      onPick={(n) =>
        addEntry(
          {
            Requirement: "Requirements",
            Comment: "Comments",
            "To-do": "To-dos",
          }[n],
        )
      }
    />
  ) : idea ? (
    <button
      className="primary"
      onClick={() =>
        create(
          "Feature",
          (f) =>
            change({ related: [...new Set([...(r.related || []), f.id])] }),
          { name: r.name, description: r.description },
        )
      }
    >
      Promote
    </button>
  ) : status !== "Shipped" ? (
    <button
      className="primary"
      onClick={() =>
        info(
          "Ship release",
          <div>
            <p>Mark {r.name} as shipped in this workspace?</p>
            <button
              onClick={() => {
                change({ status: "Shipped" });
                notify("Release shipped");
              }}
            >
              Ship release
            </button>
          </div>,
        )
      }
    >
      Ship release
    </button>
  ) : null;
  const actions = (
    <div className="rec-actions">
      {!feature && primary}
      {!full && (
        <a
          className="rec-button"
          href={recordURL(r.type, r.id)}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey) return;
            e.preventDefault();
            showRecord(r.id, true);
          }}
        >
          Details ›
        </a>
      )}
      <button aria-label="Copy link" onClick={copy}>
        <I n="export" />
      </button>
      <Action
        label="•••"
        options={["Copy link", "Print"]}
        onPick={(v) => (v === "Print" ? window.print() : copy())}
      />
      {!full && (
        <button aria-label="Close drawer" onClick={closeRecord}>
          <I n="close" />
        </button>
      )}
    </div>
  );
  const description = (
    <div className="rec-description">
      <div
        className="rec-editor"
        role="textbox"
        aria-label={r.type + " description"}
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Add description"
        onBlur={(e) => {
          if (e.currentTarget.innerText !== (r.description || ""))
            change({
              description: e.currentTarget.innerText,
              descriptionEdited: true,
            });
        }}
      >
        {r.description}
      </div>
      <div className="rec-attachments">
        {!idea && (
          <button
            onClick={() =>
              ask("Add whiteboard", (name) => change({ whiteboard: name }))
            }
          >
            <I n="whiteboard" /> {r.whiteboard || "Add whiteboard"}
          </button>
        )}
        <label>
          <I n="attach" /> {r.attachment || "Attach files"}
          <input
            type="file"
            onChange={(e) => {
              if (e.target.files[0])
                change({ attachment: e.target.files[0].name });
            }}
          />
        </label>
      </div>
    </div>
  );
  const fieldValue = (label) => {
    if (label === "Status")
      return (
        <select
          aria-label="Status"
          style={{ background: statusColor + "99" }}
          value={status}
          onChange={(e) => change({ status: e.target.value })}
        >
          {[
            ...new Set([
              status,
              ...(idea ? ideaStates : release ? releaseStates : statuses),
            ]),
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      );
    if (label === "Type")
      return (
        <select
          aria-label="Type"
          value={r.featureType || "New"}
          onChange={(e) => change({ featureType: e.target.value })}
        >
          {["New", "Enhancement", "Bug", "Research"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      );
    if (label === "Release")
      return moveRelease ? (
        <select
          aria-label="Release"
          autoFocus
          value={r.release || ""}
          onBlur={() => setMoveRelease(false)}
          onChange={(e) => {
            change({ release: +e.target.value });
            setMoveRelease(false);
          }}
        >
          {list("Release").map((x) => (
            <option key={x.id} value={x.releaseId}>
              {x.id} {x.name}
            </option>
          ))}
        </select>
      ) : (
        <>
          <button
            className="rec-inline"
            onClick={() => currentRelease && open(currentRelease)}
          >
            <I n="release" />　
            {currentRelease
              ? currentRelease.id + " " + currentRelease.name
              : fields.Release}
          </button>
          <button
            className="rec-edit"
            aria-label="Change release"
            onClick={() => setMoveRelease(true)}
          >
            ⌄
          </button>
        </>
      );
    if (label === "Workspace" || label === "For workspace")
      return (
        <button className="rec-inline" onClick={() => go("strategy/overview")}>
          <I n="columns" />　{ws}
        </button>
      );
    if (label === "Created by" || label === "Owner") {
      const n = label === "Owner" ? fields.Owner || globalThis.__bahaUserName || "Workspace Member" : createdBy;
      return (
        <>
          <i className="rec-avatar">{initials(n)}</i>
          {n}
        </>
      );
    }
    if (label === "Product value")
      return (
        <span className="rec-score">
          <I n="score" size={11} /> {r.score ?? fields[label] ?? 0}
        </span>
      );
    if (label === "Progress")
      return (
        <>
          <progress max="100" value={parseInt(fields.Progress) || 0} />
          {fields.Progress || "Add progress"}
        </>
      );
    if (label === "Tags")
      return (
        <input
          aria-label="Tags"
          placeholder="Add tags"
          defaultValue={r.tags || ""}
          onBlur={(e) => {
            if (e.target.value !== (r.tags || ""))
              change({ tags: e.target.value });
          }}
        />
      );
    if (label === "Release date (external)" && r.date)
      return formatDate(r.date);
    if (label === "Release date (internal)" && r.date)
      return new Date(r.date + "T12:00:00").toLocaleDateString("en-US", {
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
      });
    if (label === "Assigned to")
      return (
        <select
          aria-label={label}
          className={r.assignee ? "" : "muted"}
          value={r.assignee || "Default (Unassigned)"}
          onChange={(e) => change({ assignee: e.target.value })}
        >
          {["Default (Unassigned)", globalThis.__bahaUserName || "Workspace Member"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      );
    const value =
      fields[label] ??
      ({
        Themes: "Select themes",
        Watchers: "No watchers",
        "Development started on": "Not started",
      }[label] ||
        "");
    return (
      <span
        className={
          /^(Select |No watchers|Not started|Add )/.test(value) ? "muted" : ""
        }
      >
        {value}
      </span>
    );
  };
  const quickFields = feature
    ? ["Status", "Assigned to", "Release"]
    : idea
      ? ["Status", "Assigned to", "Product value"]
      : ["Status", "Owner", "Release date (internal)"];
  const sequence =
    !full && Array.isArray(history.state?.reviewSequence)
      ? history.state.reviewSequence.filter((id) => find(id))
      : [];
  const position = sequence.indexOf(r.id);
  const fieldList = (
    <div className="rec-fields">
      {fieldsByType[r.type]
        .filter((label) => full || !quickFields.includes(label))
        .map((label) => (
          <div key={label} className="rec-field">
            <span>{label}</span>
            <div>{fieldValue(label)}</div>
          </div>
        ))}
      {Object.entries(r.customFields || {}).map(([k, v]) => (
        <div key={k} className="rec-field">
          <span>{k}</span>
          <input
            aria-label={k}
            defaultValue={v}
            onBlur={(e) =>
              change({
                customFields: { ...r.customFields, [k]: e.target.value },
              })
            }
          />
        </div>
      ))}
      <button
        className="rec-custom"
        onClick={() =>
          ask("Add custom field", (key) =>
            change({ customFields: { ...r.customFields, [key]: "" } }),
          )
        }
      >
        ⊕ Add custom field
      </button>
    </div>
  );
  const singular =
    tab === "Requirements"
      ? "requirement"
      : tab === "Comments"
        ? "comment"
        : tab === "To-dos"
          ? "to-do"
          : tab.toLowerCase();
  let panel;
  if (tab === "Overview")
    panel = full ? (
      fieldList
    ) : (
      <>
        <section className="plan-description">
          <h3>Description</h3>
          {description}
        </section>
        <details className="plan-more-fields" open>
          <summary>More properties</summary>
          {fieldList}
        </details>
      </>
    );
  else if (tab === "Proposals") panel = <RecordProposals events={proposals} />;
  else if (tab === "Phases")
    panel = (
      <section className="rec-section">
        <button
          onClick={() =>
            ask("Add phase", (n) => change({ phases: [...phases, [n, ""]] }))
          }
        >
          ⊕ Add phase
        </button>{" "}
        <button
          onClick={() =>
            ask("Add milestone", (n) =>
              change({ phases: [...phases, [n, ""]] }),
            )
          }
        >
          ⊕ Add milestone
        </button>
        <button className="rec-custom" onClick={() => go("releases/gantt")}>
          View Gantt
        </button>
        <table>
          <thead>
            <tr>
              <th>Release phase</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {phases.map(([n, d], i) => (
              <tr key={i}>
                <td>
                  <i
                    className="rec-swatch"
                    style={{
                      background: [
                        "#999",
                        "#dcc07b",
                        "#8bbccb",
                        "#83bb53",
                        "#f6ab62",
                        "#df727a",
                        "#907c9a",
                        "#458dc2",
                      ][i % 8],
                    }}
                  />
                  {n}
                </td>
                <td>{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    );
  else if (tab === "Votes")
    panel = (
      <section className="rec-section">
        <div className="rec-promotion">
          <I n="ai" />{" "}
          <b>Gain customer and revenue insights with Ideas Advanced</b>
          <button onClick={() => go("ideas/people")}>Try free</button>
        </div>
        <div className="rec-votes">
          <b>Totals</b>
          <div className="rec-vote-totals">
            <div>
              <i>
                <I n="check" size={21} />
              </i>
              <span>
                Votes<strong>{r.votes || 0}</strong>
              </span>
            </div>
            {source.rank && (
              <div>
                <i>
                  <I n="tree" size={20} />
                </i>
                <span title={"In " + ws}>
                  In Fredwin Cycling…<strong>{source.rank}</strong>
                </span>
              </div>
            )}
            <button
              onClick={() =>
                change({
                  voted: !r.voted,
                  votes: Math.max(0, (r.votes || 0) + (r.voted ? -1 : 1)),
                })
              }
            >
              {r.voted ? "Remove vote" : "Vote"}
            </button>
          </div>
          <hr />
          <b>Vote trend</b>
          <p className="muted">
            A vote trend will start the week after idea creation.
          </p>
        </div>
      </section>
    );
  else if (tab === "Related")
    panel = (
      <section className="rec-section">
        <h3>Linked records {connections.length}</h3>
        <table>
          <thead>
            <tr>
              <th>Relationship</th>
              <th>Record</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {connections.map(([relationship, label, relStatus], i) => {
              const reference = label.match(/^DEMO(?:CO)?-[A-Z]*-?\d+/)?.[0];
              const name = reference
                ? label.slice(reference.length).trim()
                : label;
              const linked =
                find(reference) || find(relationship) || find(name);
              return (
                <tr key={i}>
                  <td>{relationship}</td>
                  <td>
                    <button
                      className="rec-link"
                      onClick={() =>
                        open(
                          linked || {
                            id: reference || name,
                            name,
                            type: relationship.replace("Belongs to ", ""),
                            status: relStatus,
                          },
                        )
                      }
                    >
                      {linked && reference
                        ? linked.id + " " + linked.name
                        : label}
                    </button>
                  </td>
                  <td>{linked?.status || relStatus}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    );
  else if (tab === "Portals")
    panel = (
      <section className="rec-section">
        <h3>Ideas portals</h3>Fredwin Cycling Ideas Portal
      </section>
    );
  else if (tab === "Research" || tab === "History")
    panel = (
      <section className="rec-section">
        <h3>{tab}</h3>
        {tab === "History" ? (
          <>
            <p>{byline}</p>
            {(r.agentHistory || [])
              .slice()
              .reverse()
              .map((item) => (
                <article key={item.id} className="b-history">
                  <strong>
                    {item.source} · {item.location}
                  </strong>
                  <small>
                    {new Date(item.at).toLocaleString()} · Updated {item.field}
                  </small>
                  <blockquote>{item.evidence}</blockquote>
                  <p>{item.after}</p>
                </article>
              ))}
          </>
        ) : (
          "No research linked to this record."
        )}
      </section>
    );
  else
    panel = (
      <section className="rec-section">
        {idea && tab === "Comments" && (
          <div>
            <button onClick={() => setInternal(false)}>
              Portal comments {recordEntries.Comments?.length || 0}
            </button>{" "}
            <button onClick={() => setInternal(true)}>
              Internal comments{" "}
              {recordEntries["Internal comments"]?.length || 0}
            </button>
          </div>
        )}
        {entries.map((n, i) => (
          <p className="rec-entry" key={i}>
            {n}
          </p>
        ))}
        {adding ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!entry.trim()) return;
              change({
                entries: {
                  ...recordEntries,
                  [noteKey]: [...entries, entry.trim()],
                },
              });
              setEntry("");
              setAdding(false);
            }}
          >
            <input
              aria-label={"Add " + singular}
              autoFocus
              required
              value={entry}
              onChange={(e) => setEntry(e.target.value)}
            />
            <button className="primary">Add {singular}</button>
          </form>
        ) : (
          <div className="rec-empty">
            <h3>
              Add{" "}
              {singular === "requirement"
                ? "a requirement"
                : singular === "to-do"
                  ? "a to-do"
                  : "a comment"}
            </h3>
            {!entries.length && (
              <p>
                There are no {tab.toLowerCase()} for this {r.type.toLowerCase()}{" "}
                yet.
              </p>
            )}
            <button className="primary" onClick={() => setAdding(true)}>
              Add {singular}
            </button>
          </div>
        )}
      </section>
    );
  return (
    <article
      className={"rec-detail " + (full ? "rec-full" : "rec-drawer")}
      aria-label={r.name}
      role={full ? "main" : "dialog"}
      onKeyDown={
        !full && tab === "Proposals" ? handleReviewShortcut : undefined
      }
      style={{
        "--record-color": feature ? statusColor : release ? "#aad2e9" : "#ddd",
      }}
    >
      {full && !idea && (
        <aside className={"rec-list " + (sidebar ? "expanded" : "")}>
          <button onClick={() => showSidebar(!sidebar)}>
            {sidebar ? "«" : "»"}　{r.type}s list
          </button>
          {sidebar &&
            list(r.type).map((v) => (
              <button key={v.id} onClick={() => open(v)}>
                {v.id}　{v.name}
              </button>
            ))}
        </aside>
      )}
      <div className="rec-main">
        <header className="rec-heading">
          <div className="rec-top">
            {badge}
            {feature && primary}
            {full && <span className="rec-by">{byline}</span>}
            {!full && actions}
          </div>
          <div className="rec-title">
            {name}
            {full && actions}
          </div>
          {!full && (
            <>
              <div className="rec-by">{byline}</div>
              <div className="plan-quick-fields">
                {quickFields.map((label) => (
                  <div key={label}>
                    <small>{label}</small>
                    <div>{fieldValue(label)}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </header>
        {r.agentHistory?.length > 0 && (
          <button
            className="b-record-source"
            onClick={() => changeTab("History")}
          >
            <I n="clock" size={12} />
            {r.agentHistory.at(-1).source} change history{" "}
            <I n="arrow" size={10} />
          </button>
        )}
        <div className="rec-columns">
          <div className="rec-left">
            {full && description}
            <nav
              onKeyDown={handleTabArrow}
              className="rec-tabs b-tabs"
              aria-label="Record tabs"
            >
              {tabs.map((t) => (
                <button
                  key={t}
                  tabIndex={t === (tabs.includes(tab) ? tab : tabs[0]) ? 0 : -1}
                  aria-current={t === tab ? "page" : undefined}
                  onClick={() => changeTab(t)}
                >
                  {t}
                  {count(t) > 0 && <small>{count(t)}</small>}
                </button>
              ))}
              <Action
                label="•••"
                options={["Overview", ...tabsByType[r.type]].filter(
                  (t) => !tabs.includes(t),
                )}
                onPick={changeTab}
              />
            </nav>
            {panel}
          </div>
          {full && (
            <aside className={"rec-overview " + (!overview ? "collapsed" : "")}>
              <button
                aria-label={overview ? "Hide overview" : "Show overview"}
                onClick={() => showOverview(!overview)}
              >
                {overview ? "»" : "«"}
              </button>
              {overview && fieldList}
            </aside>
          )}
        </div>
        {!full && position >= 0 && sequence.length > 1 && (
          <footer className="plan-record-step">
            <span>
              Record <b>{position + 1}</b> of {sequence.length}
            </span>
            <button
              disabled={position === 0}
              onClick={() => stepDrawer(sequence[position - 1])}
            >
              ← Previous
            </button>
            <button
              disabled={position === sequence.length - 1}
              onClick={() => stepDrawer(sequence[position + 1])}
            >
              Next →
            </button>
          </footer>
        )}
      </div>
    </article>
  );
}
