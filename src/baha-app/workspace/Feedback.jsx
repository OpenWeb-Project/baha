import { handleTabArrow } from "../baha/tabNavigation";
import {
  useReviewFilter,
  ReviewEmpty,
  ReviewOrder,
} from "../baha/ReviewFilter";
import React, { useState } from "react";
import {
  useSpace,
  useLocal,
  Tag,
  ideaStates,
  statusColors,
  ws,
  ref,
} from "./state";
import { Action, Toolbar, SearchInput, Table } from "./Chrome";
import { statuses } from "../data";
import { go, recordURL } from "./navigation";
import chartData from "./chartData.json";
import layout from "./layoutData.json";
import { ProposalCount } from "../baha/ProposalCount";
import { I } from "../Icons";
const matches = (r, q) =>
  (r.id + " " + r.name).toLowerCase().includes(q.toLowerCase());
function IdeaCard({ record, open }) {
  return (
    <button
      className="ws-ideacard"
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", record.id)}
      style={{ borderLeftColor: statusColors[record.status] }}
      onClick={() => open(record)}
    >
      <small>
        <I n="idea" size={12} />　{record.id}
      </small>
      <strong>{record.name}</strong>
      <span className="idea-card-foot">
        <span>
          <I n="idea" size={11} /> Idea
        </span>
        <span title="Customer votes">{record.votes ?? 0} votes</span>
      </span>
    </button>
  );
}
function Activity({ rows, open }) {
  const [tab, setTab] = useState("New");
  const items =
    tab === "Popular" ? [...rows].sort((a, b) => b.votes - a.votes) : rows;
  return (
    <>
      <div onKeyDown={handleTabArrow} className="ws-tabs b-tabs">
        {["New", "Popular", "Similar"].map((t) => (
          <button
            tabIndex={t === tab ? 0 : -1}
            aria-pressed={t === tab}
            key={t}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Similar" ? (
        <p className="ws-muted ws-padding">No similar ideas found.</p>
      ) : (
        <div className="ws-inset-scroll">
          <Table
            columns={["Name", "Category", "Status", "Created"]}
            rows={items.map((i) => [i.name, "", i.status, i.date])}
            onRow={(r) => open(rows.find((i) => i.name === r[0]))}
            render={(j, r) => (j === 2 ? <Tag>{r[j]}</Tag> : r[j])}
          />
        </div>
      )}
    </>
  );
}
function Volume({ count }) {
  return (
    <div className="ws-volume">
      <strong>{count} ideas over the past 30 days</strong>
      <div className="ws-linechart">
        <svg
          viewBox="0 0 360 220"
          preserveAspectRatio="none"
          aria-label="Ideas volume over twelve months"
          role="img"
        >
          <polyline
            points="4,215 34,215 66,215 98,215 130,215 162,215 194,215 226,215 258,215 290,215 322,195 354,8"
            fill="none"
            stroke="#0073bb"
            strokeWidth="2"
          />
          {[4, 34, 66, 98, 130, 162, 194, 226, 258, 290, 322, 354].map(
            (x, i) => (
              <circle
                key={x}
                cx={x}
                cy={i === 11 ? 8 : i === 10 ? 195 : 215}
                r="3"
                fill="white"
                stroke="#0073bb"
                strokeWidth="2"
              />
            ),
          )}
        </svg>
      </div>
      <small>
        Nov　Dec　Jan　Feb　Mar　Apr　May　Jun　Jul　Aug　Sep　Oct　Nov
      </small>
    </div>
  );
}
function IdeasDashboard({ rows, open, setFilter, panels, create }) {
  const { find } = useSpace();
  const [settings, setSettings] = useState("Ideas portals");
  const order = [
    "Future consideration",
    "Planned",
    "Will not implement",
    "Shipped",
    "Already exists",
    "Needs review",
  ];
  let angle = 0;
  const segments = order.map((s) => {
    const value = rows.filter((r) => r.status === s).length;
    const start = angle;
    angle += (value / (rows.length || 1)) * 100;
    return { s, value, start, end: angle };
  });
  const charts = {
    Status: (
      <div className="ws-donutpanel">
        <div
          className="ws-donut"
          style={{
            background: rows.length
              ? "conic-gradient(" +
                segments
                  .map(
                    (t) =>
                      statusColors[t.s] + " " + t.start + "% " + t.end + "%",
                  )
                  .join(",") +
                ")"
              : "#eee",
          }}
        >
          {segments
            .filter((t) => t.value)
            .map((t) => {
              const a = ((t.start + t.end) / 200) * Math.PI * 2;
              return (
                <span
                  key={t.s}
                  style={{
                    left: 50 + 40 * Math.sin(a) + "%",
                    top: 50 - 40 * Math.cos(a) + "%",
                  }}
                >
                  {(t.end - t.start).toFixed(1)}%
                </span>
              );
            })}
        </div>
        <div className="ws-legend">
          {segments.map((t) => (
            <button key={t.s} title={t.s} onClick={() => setFilter(t.s)}>
              <i style={{ background: statusColors[t.s] }} />
              <b>{t.value}</b>
              <span>{t.s}</span>
            </button>
          ))}
        </div>
      </div>
    ),
    Settings: (
      <>
        <div onKeyDown={handleTabArrow} className="ws-tabs b-tabs">
          {["Ideas portals", "Watchers"].map((s) => (
            <button
              tabIndex={settings === s ? 0 : -1}
              aria-pressed={settings === s}
              key={s}
              onClick={() => setSettings(s)}
            >
              {s}
            </button>
          ))}
        </div>
        <p className="ws-padding">
          {settings === "Watchers" ? (
            "No watchers"
          ) : (
            <button className="ws-textlink" onClick={() => go("ideas/list")}>
              Fredwin Cycling Demo Ideas Portal
            </button>
          )}
        </p>
        <footer>
          <button
            className="ws-textlink"
            onClick={() => create("Ideas portal")}
          >
            ⊕ Add ideas portal
          </button>
          <button className="ws-textlink" onClick={() => go("ideas/people")}>
            View all
          </button>
        </footer>
      </>
    ),
    Activity: <Activity rows={rows} open={open} />,
    Volume: <Volume count={rows.length} />,
    "Recent comments": (
      <div className="ws-padding">
        <h3>Today — November 27, 2026</h3>You created a portal comment on idea{" "}
        <button className="ws-textlink" onClick={() => open(find("DEMO-I-16"))}>
          DEMO-I-16 {find("DEMO-I-16")?.name}
        </button>
      </div>
    ),
    "Top themes": (
      <div className="ws-empty">
        <I n="idea" size={28} />
        <p>No themes match the current filters.</p>
        <button onClick={() => go("ideas/themes")}>Add theme</button>
      </div>
    ),
    "Top contributors": (
      <Table
        columns={["Name", "Ideas"]}
        rows={ref("ideas/overview")
          .tables.at(-1)
          .map((r) => r.filter(Boolean).slice(-2))}
      />
    ),
  };
  return (
    <div className="ws-dashboard">
      {panels.map((p) => (
        <section key={p} className="ws-panel">
          <h3>{p}</h3>
          {charts[p]}
        </section>
      ))}
    </div>
  );
}
const allPanels = [
  "Status",
  "Settings",
  "Activity",
  "Volume",
  "Recent comments",
  "Top themes",
  "Top contributors",
];
export function Feedback({ route }) {
  const { list, open, put, create } = useSpace();
  const [filter, setFilter] = useState(
      route === "ideas/board"
        ? "Future consideration, Needs review, Planned"
        : "Any",
    ),
    [q, setQ] = useState(""),
    [group, setGroup] = useState("Workspace");
  const [panels, setPanels] = useLocal("idea-panels", allPanels);
  const board = route === "ideas/board";
  const review = useReviewFilter();
  const [showOther, setShowOther] = useState(false);
  const lanes =
    filter === "Any" || showOther
      ? ideaStates
      : ideaStates.filter((s) => filter.split(", ").includes(s));
  const rows = list("Idea").filter(
    (r) =>
      (filter === "Any" || filter.split(", ").includes(r.status)) &&
      (!board || review.includes(r.id)) &&
      matches(r, q),
  );
  const grouped = new Map(
    lanes.map((s) => [
      s,
      rows
        .filter((r) => r.status === s)
        .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true })),
    ]),
  );
  return (
    <>
      <Toolbar
        route={route}
        title={board ? "Ideas board" : "Ideas overview"}
        primary="Add idea"
        onPrimary={() => create("Idea", open)}
        settings={{ filter }}
        restore={(s) => setFilter(s.filter || "Any")}
      >
        {board ? (
          <>
            <Action
              label={"Group records by: " + group}
              options={["Workspace", "Status"]}
              onPick={setGroup}
            />
            <Action
              label={"Groups: " + ws}
              options={[ws]}
              onPick={() => setGroup("Workspace")}
            />
          </>
        ) : (
          <>
            <Action
              label="Add panel"
              options={allPanels}
              onPick={(p) =>
                setPanels((old) => [p, ...old.filter((x) => x !== p)])
              }
            />
            <Action
              label={"Workspace name: " + ws}
              options={[ws]}
              onPick={() => setFilter("Any")}
            />
            <Action
              label="Idea categories: Any"
              options={["Any", "Uncategorized"]}
              onPick={() => setFilter("Any")}
            />
          </>
        )}
        <Action
          label={"Idea status: " + filter}
          options={["Any", ...ideaStates]}
          onPick={setFilter}
        />
        {board && <SearchInput value={q} onChange={setQ} />}
      </Toolbar>
      {board ? (
        <div className="ws-scroll">
          <div className="ws-kanban">
            {review.enabled && (
              <ReviewOrder
                ids={[...grouped.values()].flat().map((r) => r.id)}
              />
            )}
            <div className="idea-board-context">
              <I n={group === "Workspace" ? "layers" : "columns"} />{" "}
              {group === "Workspace" ? ws : "Idea status"}{" "}
              <span>{rows.length} ideas</span>
              {filter !== "Any" && (
                <button onClick={() => setShowOther(!showOther)}>
                  {showOther ? "Hide other statuses" : "Show other statuses"}
                </button>
              )}
            </div>
            {review.enabled && !rows.length && <ReviewEmpty />}
            <div className="ws-laneheads">
              {lanes.map((s) => {
                const laneRows = grouped.get(s);
                if (review.enabled && !laneRows.length) return null;
                const ids = laneRows.map((r) => r.id);
                return (
                  <section
                    key={s}
                    className="ws-ideastack"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      const row = list("Idea").find(
                        (i) => i.id === e.dataTransfer.getData("text/plain"),
                      );
                      if (row) put({ ...row, status: s });
                    }}
                  >
                    <header className="idea-lane-title">
                      <i style={{ background: statusColors[s] }} />
                      <strong>{s}</strong>
                      <span className="lane-count">{laneRows.length}</span>
                      <button
                        aria-label={"Add idea to " + s}
                        onClick={() => create("Idea", open, { status: s })}
                      >
                        <I n="plus" size={11} />
                      </button>
                    </header>
                    {laneRows.map((r) => (
                      <div className="proposal-card" key={r.id}>
                        <IdeaCard
                          record={r}
                          open={(record) => open(record, ids)}
                        />
                        <ProposalCount recordId={r.id} sequence={ids} />
                      </div>
                    ))}
                    <button
                      className="ws-addrecord"
                      onClick={() => create("Idea", open, { status: s })}
                    >
                      Add idea
                    </button>
                  </section>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="ws-scroll light">
          <IdeasDashboard
            rows={rows}
            open={open}
            setFilter={setFilter}
            panels={panels}
            create={create}
          />
        </div>
      )}
    </>
  );
}
export function RecordList({ route, kind }) {
  const review = useReviewFilter();
  const { list, open, put, notify } = useSpace();
  const [q, setQ] = useState(""),
    [filter, setFilter] = useState("Any");
  const [edit, setEdit] = useState(false),
    [selected, setSelected] = useState([]);
  const [sort, setSort] = useState(null);
  const idea = kind === "Idea",
    all = list(kind);
  const states = idea ? ideaStates : statuses;
  const order = (idea ? layout.ideaTable : layout.featureTable).order;
  const columns = [
    ["name", kind],
    ["status", "Status"],
    ...(idea ? [["votes", "Votes"]] : [["featureType", "Type"]]),
    ["score", "Product value"],
    ["id", "Reference"],
    ["date", "Created"],
    ...(idea
      ? [
          ["categories", "Categories"],
          ["workspace", "Workspace"],
        ]
      : []),
  ];
  const value = (r, key) => {
    if (key === "workspace") return ws;
    if (key === "date")
      return r.created || r.date || (!idea ? "Nov 27, 2026" : "");
    if (key === "featureType") return r.featureType || "New";
    if (key === "categories") return r.categories || "";
    return r[key] ?? "";
  };
  const items = all.filter(
    (r) =>
      review.includes(r.id) &&
      matches(r, q) &&
      (filter === "Any" || r.status === filter),
  );
  items.sort((a, b) => {
    if (!sort) return order.indexOf(a.id) - order.indexOf(b.id);
    const left = value(a, sort.key),
      right = value(b, sort.key);
    if (
      sort.key === "date" &&
      Number.isFinite(Date.parse(left)) &&
      Number.isFinite(Date.parse(right))
    )
      return (Date.parse(left) - Date.parse(right)) * sort.dir;
    return (
      String(left).localeCompare(String(right), undefined, { numeric: true }) *
      sort.dir
    );
  });
  const openRow = (r) =>
    open(
      r,
      items.map((item) => item.id),
    );
  const checked = items.filter((r) => selected.includes(r.id));
  const toggle = (id) =>
    setSelected((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
    );
  const statusSelect = (r) => (
    <select
      aria-label={"Status for " + r.id}
      value={r.status}
      onChange={(e) => put({ ...r, status: e.target.value })}
    >
      {[...new Set([r.status, ...states])].map((s) => (
        <option key={s}>{s}</option>
      ))}
    </select>
  );
  function cell(r, key) {
    if (key === "name")
      return edit ? (
        <input
          aria-label={"Name for " + r.id}
          key={r.id + r.name}
          defaultValue={r.name}
          onBlur={(e) => {
            const name = e.target.value.trim();
            if (name && name !== r.name) put({ ...r, name });
            else e.target.value = r.name;
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
        />
      ) : (
        <a
          href={recordURL(kind, r.id)}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            openRow(r);
          }}
        >
          {r.name}
        </a>
      );
    if (key === "status") return edit ? statusSelect(r) : <Tag>{r.status}</Tag>;
    if (key === "id")
      return (
        <>
          <code>{r.id}</code>
          {route === "roadmaps/list" && (
            <ProposalCount
              recordId={r.id}
              sequence={items.map((item) => item.id)}
            />
          )}
        </>
      );
    return value(r, key) === "" ? "—" : value(r, key);
  }
  return (
    <>
      <Toolbar
        route={route}
        title={
          route === "roadmaps/list"
            ? "List report"
            : idea
              ? "Ideas list"
              : "Features list"
        }
        primary="Create new report"
        onPrimary={() => go("roadmaps/pivot")}
        settings={{ filter, q }}
        restore={(s) => {
          setFilter(s.filter || "Any");
          setQ(s.q || "");
        }}
      >
        {route === "roadmaps/list" && (
          <Action
            label="Visualize records in"
            options={["List", "Board", "Prioritization"]}
            onPick={(v) => go("ideas/" + v.toLowerCase())}
          />
        )}
        <SearchInput
          value={q}
          onChange={setQ}
          placeholder={"Find " + (idea ? "ideas" : "features") + "…"}
        />
        <Action
          label={"Status: " + filter}
          options={["Any", ...states]}
          onPick={setFilter}
        />
        <Action
          label="Workspace"
          options={[ws]}
          onPick={() => setFilter("Any")}
        />
        <button
          aria-pressed={edit}
          className={edit ? "active" : ""}
          onClick={() => setEdit(!edit)}
        >
          {edit ? "Finish editing" : "Edit mode"}
        </button>
        <span className="spacer" />
        <small>
          {items.length} of {all.length} {idea ? "ideas" : "features"}
        </small>
      </Toolbar>
      {checked.length > 0 && (
        <div className="plan-selection">
          <strong>{checked.length} selected</strong>
          <Action
            label="Set status"
            options={states}
            onPick={(status) => {
              checked.forEach((r) => put({ ...r, status }));
              notify("Updated " + checked.length + " records");
              setSelected([]);
            }}
          />
          <button onClick={() => setSelected([])}>Clear selection</button>
        </div>
      )}
      <main className="ws-scroll plan-list">
        {review.enabled && <ReviewOrder ids={items.map((r) => r.id)} />}
        <table>
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  aria-label="Select visible records"
                  checked={!!items.length && checked.length === items.length}
                  ref={(el) => {
                    if (el)
                      el.indeterminate =
                        checked.length > 0 && checked.length < items.length;
                  }}
                  onChange={(e) =>
                    setSelected(e.target.checked ? items.map((r) => r.id) : [])
                  }
                />
              </th>
              {columns.map(([key, label]) => (
                <th
                  key={key}
                  aria-sort={
                    sort?.key === key
                      ? sort.dir === 1
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                >
                  <button
                    onClick={() =>
                      setSort({ key, dir: sort?.key === key ? -sort.dir : 1 })
                    }
                  >
                    {label}
                    {sort?.key === key && (sort.dir === 1 ? " ↑" : " ↓")}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((r) => (
              <tr
                key={r.id}
                data-selected={selected.includes(r.id) || undefined}
                onClick={(e) => {
                  if (!e.target.closest("a,button,input,select")) openRow(r);
                }}
              >
                <td>
                  <input
                    type="checkbox"
                    aria-label={"Select " + r.id}
                    checked={selected.includes(r.id)}
                    onChange={() => toggle(r.id)}
                  />
                </td>
                {columns.map(([key]) => (
                  <td key={key} data-field={key}>
                    {cell(r, key)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && review.enabled && <ReviewEmpty />}
        {!items.length && !review.enabled && (
          <div className="plan-no-results">
            <strong>No matching {idea ? "ideas" : "features"}</strong>
            <button
              onClick={() => {
                setQ("");
                setFilter("Any");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </main>
    </>
  );
}
export function Rank({ route, kind }) {
  const { list, open, create, notify } = useSpace(),
    items = list(kind);
  const [order, rank] = useLocal(
    "rank-" + kind,
    kind === "Idea"
      ? ref("ideas/prioritization").text.match(/DEMO-I-\d+/g) || []
      : chartData.featureRank,
  );
  const [q, setQ] = useState(""),
    [filter, setFilter] = useState("Any"),
    [hide, setHide] = useState(false);
  // Older local prototypes seeded the complete list as ranked. Preserve manually reordered lists.
  React.useEffect(() => {
    const old = items.filter((r) => r.id !== "DEMO-31").map((r) => r.id);
    if (
      kind === "Feature" &&
      old.length === order.length &&
      old.every((v, i) => v === order[i])
    )
      rank(chartData.featureRank);
  }, []);

  const ids = [...new Set(order)],
    unranked = items.filter(
      (r) =>
        !ids.includes(r.id) &&
        !["Shipped", "Will not implement", "Already exists"].includes(
          r.status,
        ) &&
        (kind !== "Idea" ||
          (!chartData.points.Idea[r.name] && r.id !== "DEMO-I-1")) &&
        matches(r, q),
    );
  function move(id, before) {
    if (!items.some((i) => i.id === id)) return;
    const next = ids.filter((i) => i !== id);
    const at = next.indexOf(before);
    next.splice(at < 0 ? next.length : at, 0, id);
    rank(next);
  }
  return (
    <div className="ws-split">
      {!hide && (
        <aside className="ws-side">
          <div className="ws-side-title">
            Unranked<button onClick={() => setHide(true)}>«</button>
          </div>
          <div className="ws-spread">
            {unranked.length} of {unranked.length}
            <button
              onClick={() => rank([...ids, ...unranked.map((r) => r.id)])}
            >
              Move all records →
            </button>
          </div>
          <hr />
          <SearchInput value={q} onChange={setQ} />
          <h4>{ws}</h4>
          {unranked.length ? (
            unranked.map((r) => (
              <button
                className="ws-rankcard"
                key={r.id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", r.id)}
                onClick={() => open(r)}
              >
                {r.id}
                <strong>{r.name}</strong>
                {r.status}
              </button>
            ))
          ) : (
            <p className="ws-rank-empty">
              No results
              <br />
              <small>Adjust your search.</small>
            </p>
          )}
        </aside>
      )}
      <main className="ws-col">
        <Toolbar
          route={route}
          primary="Create new report"
          onPrimary={() => go("roadmaps/pivot")}
          title={(kind === "Idea" ? "Ideas" : "Features") + " prioritization"}
        >
          {hide && (
            <button onClick={() => setHide(false)}>Show unranked</button>
          )}
          <Action
            label="Visualize records in"
            options={["List", "Board"]}
            onPick={(s) =>
              go((kind === "Idea" ? "ideas/" : "features/") + s.toLowerCase())
            }
          />
          <Action
            label={kind + " status: " + filter}
            options={["Any", ...new Set(items.map((r) => r.status))]}
            onPick={setFilter}
          />
        </Toolbar>
        <div
          className="ws-scroll ws-report ws-rank-table"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => move(e.dataTransfer.getData("text/plain"))}
        >
          <div className="ws-ranking-tools">
            <button className="primary" onClick={() => create(kind, open)}>
              Add {kind.toLowerCase()}
            </button>
            <button onClick={() => notify("Rank updated")}>
              Update {kind.toLowerCase()} rank
            </button>
            <button
              onClick={() =>
                rank(
                  ids.filter(
                    (id) =>
                      items.find((r) => r.id === id)?.status !== "Shipped",
                  ),
                )
              }
            >
              Remove shipped {kind.toLowerCase()}s
            </button>
            <small>
              1 - {ids.length} of {ids.length}
            </small>
          </div>
          <table className="ws-table">
            <thead>
              <tr>
                {["Rank", kind, "Product value", "Reference", "Status"].map(
                  (t) => (
                    <th key={t}>{t}</th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {ids.map((id, i) => {
                const r = items.find((r) => r.id === id);
                return (
                  r &&
                  (filter === "Any" || r.status === filter) && (
                    <tr
                      key={id}
                      draggable
                      onDragStart={(e) =>
                        e.dataTransfer.setData("text/plain", id)
                      }
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.stopPropagation();
                        move(e.dataTransfer.getData("text/plain"), id);
                      }}
                    >
                      <td>{i + 1}</td>
                      <td>
                        <button className="ws-textlink" onClick={() => open(r)}>
                          {r.name}
                        </button>
                      </td>
                      <td>♡ {r.score || 0}</td>
                      <td>
                        <button className="ws-id-pill" onClick={() => open(r)}>
                          {id}
                        </button>
                      </td>
                      <td>
                        <Tag>{r.status}</Tag>
                      </td>
                    </tr>
                  )
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
