import { handleTabArrow } from "../baha/tabNavigation";
import {
  useReviewFilter,
  ReviewEmpty,
  ReviewOrder,
} from "../baha/ReviewFilter";
import { ProposalCount } from "../baha/ProposalCount";
import React, { useRef, useState } from "react";
import { useSpace, useLocal, ref, ws, Tag } from "./state";
import { Toolbar, Action } from "./Chrome";
import { I } from "../Icons";
import { go } from "./navigation";
import chartData from "./chartData.json";
import recordData from "./recordData.json";
import { barPlacement, recordRange, timeWindow } from "./timeline";
import { formatDate } from "../data";
const zooms = ["3M", "6M", "1Y", "Fit", "Custom"];
function Scale({ zoom, setZoom }) {
  return (
    <div className="ws-scale">
      {zooms.map((z) => (
        <button
          key={z}
          aria-pressed={z === zoom}
          className={z === zoom ? "active" : ""}
          onClick={() => setZoom(z)}
        >
          {z}
        </button>
      ))}
    </div>
  );
}
const dateLabel = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const monthLabel = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "2-digit",
  timeZone: "UTC",
});
function PeriodCalendar({ period }) {
  return (
    <div className="plan-period">
      {period.months.map(({ date, days }) => (
        <span key={date.toISOString()} style={{ flexGrow: days }}>
          {monthLabel.format(date)}
        </span>
      ))}
    </div>
  );
}
function TimeControls({
  zoom,
  changeZoom,
  customMonths,
  setCustomMonths,
  setOffset,
}) {
  return (
    <>
      <Scale zoom={zoom} setZoom={changeZoom} />
      {zoom === "Custom" && (
        <select
          aria-label="Months in timeline"
          value={customMonths}
          onChange={(e) => setCustomMonths(+e.target.value)}
        >
          {[1, 2, 3, 4, 6, 9, 12].map((n) => (
            <option key={n} value={n}>
              {n} months
            </option>
          ))}
        </select>
      )}
      <button
        aria-label="Earlier month"
        onClick={() => setOffset((n) => n - 1)}
      >
        ‹
      </button>
      <button aria-label="Later month" onClick={() => setOffset((n) => n + 1)}>
        ›
      </button>
    </>
  );
}
function GridLines({ period }) {
  return (
    <div className="plan-time-grid" aria-hidden="true">
      {period.months.map(({ date, days }) => (
        <i key={date.toISOString()} style={{ flexGrow: days }} />
      ))}
    </div>
  );
}
export function Gantt({ route }) {
  const review = useReviewFilter();
  const strategy = route === "roadmaps/strategy",
    portfolio = route === "roadmaps/portfolio";
  const { list, open, create, find, notify } = useSpace(),
    type = strategy ? "Initiative" : "Release";
  const groups =
    portfolio || strategy
      ? list("Initiative")
      : list("Release").filter((r) => !r.parking && !r.historical);
  const [expanded, setExpanded] = useState([groups[0]?.id]),
    [zoom, setZoom] = useState("Fit"),
    [history, showHistory] = useState(false),
    [filter, setFilter] = useState("Any");
  const [progress, setProgress] = useState(true);
  const [offset, setOffset] = useState(0),
    [customMonths, setCustomMonths] = useState(6);
  const visibleGroups = [];
  const allFeatures = list("Feature");
  function changeZoom(z) {
    setZoom(z);
    setOffset(0);
  }
  const rows = [];
  for (const g of groups) {
    if (filter !== "Any" && g.name !== filter) continue;
    const features = allFeatures.filter(
      (r) =>
        review.includes(r.id) &&
        (strategy
          ? recordData[r.id]?.fields.Initiative?.startsWith(g.id + " ")
          : r.release === g.releaseId),
    );
    if (!review.includes(g.id) && !features.length) continue;
    visibleGroups.push(g);
    rows.push({ ...g, group: true });
    if (!review.enabled && !expanded.includes(g.id)) continue;
    const measured = chartData.bars[strategy ? "strategyBars" : "releaseBars"];
    const order = Object.keys(measured);
    features.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
    const phases =
      strategy || review.enabled
        ? []
        : (g.phases ?? recordData[g.id]?.phases ?? []);
    for (const [n, date] of phases.slice(0, 4))
      rows.push({
        name: n,
        date,
        id: g.id + n,
        type: "Release phase",
      });
    rows.push(...features);
    for (const [n, date] of phases.slice(4))
      rows.push({
        name: n,
        date,
        id: g.id + n,
        type: "Release phase",
      });
  }
  const ranges = rows.map((r) => recordRange(r, recordData[r.id]));
  const period = timeWindow(ranges, zoom, offset, customMonths);
  const title = portfolio
    ? "Portfolio roadmap"
    : strategy
      ? "Strategic roadmap"
      : "Releases, phases, and features Gantt";
  if (portfolio) return <Portfolio route={route} />;
  return (
    <>
      <Toolbar
        title={title}
        route={route}
        primary={portfolio ? null : "Add " + type.toLowerCase()}
        onPrimary={() => create(type)}
        settings={{ zoom, filter, offset, customMonths }}
        restore={(s) => {
          setZoom(s.zoom || "Fit");
          setOffset(s.offset || 0);
          setCustomMonths(s.customMonths || 6);
          setFilter(s.filter || "Any");
        }}
      >
        <Action
          label="Visualize records in"
          options={["Gantt", "Features roadmap", "Portfolio roadmap"]}
          onPick={(s) =>
            go(
              s === "Gantt"
                ? "releases/gantt"
                : s === "Portfolio roadmap"
                  ? "roadmaps/portfolio"
                  : "roadmaps/features",
            )
          }
        />
        <Action
          label="⚙"
          options={["Show progress", "Hide progress"]}
          onPick={(s) => setProgress(s === "Show progress")}
        />
        <Action
          label={"Workspace name: " + ws}
          options={[ws]}
          onPick={() => setFilter("Any")}
        />
        <Action
          label={type + " name: " + filter}
          options={["Any", ...groups.map((r) => r.name)]}
          onPick={setFilter}
        />
      </Toolbar>
      <div className="ws-split">
        <main className="ws-scroll light plan-timeline">
          {review.enabled && <ReviewOrder ids={rows.map((r) => r.id)} />}
          <div className="plan-timeline-tools">
            <strong>
              <I n="roadmap" /> Timeline
            </strong>
            <span>
              {visibleGroups.length} {strategy ? "initiatives" : "releases"}
            </span>
            {!review.enabled && (
              <button
                onClick={() => {
                  setExpanded(
                    visibleGroups.every((g) => expanded.includes(g.id))
                      ? []
                      : visibleGroups.map((g) => g.id),
                  );
                }}
              >
                {visibleGroups.every((g) => expanded.includes(g.id))
                  ? "Collapse all"
                  : "Expand all"}
              </button>
            )}
            <TimeControls
              zoom={zoom}
              changeZoom={changeZoom}
              customMonths={customMonths}
              setCustomMonths={setCustomMonths}
              setOffset={setOffset}
            />
          </div>
          <div className="ws-gantt">
            <div className="ws-ganttheader">
              <span>
                {type.toUpperCase()}
                {progress && <small>PROGRESS</small>}
              </span>
              <div>
                <PeriodCalendar period={period} />
              </div>
            </div>
            {review.enabled && !rows.length && <ReviewEmpty />}
            {rows.map((r, i) => {
              const placement = barPlacement(ranges[i], period);
              const dates =
                ranges[i] &&
                dateLabel.formatRange(
                  new Date(ranges[i][0]),
                  new Date(ranges[i][1]),
                );
              return (
                <div
                  className={"ws-ganttrow " + (r.group ? "group" : "")}
                  key={r.id}
                >
                  <div className="ws-timeline-label">
                    {r.group && !review.enabled && (
                      <button
                        aria-label={
                          (expanded.includes(r.id) ? "Collapse " : "Expand ") +
                          r.name
                        }
                        onClick={() =>
                          setExpanded((old) =>
                            old.includes(r.id)
                              ? old.filter((x) => x !== r.id)
                              : [...old, r.id],
                          )
                        }
                      >
                        {expanded.includes(r.id) ? "▾" : "▸"}
                      </button>
                    )}
                    <button
                      title={r.name}
                      onClick={() => open(find(r.id) || r)}
                    >
                      {r.type === "Feature" && <span>{r.id}　</span>}
                      {r.name}
                    </button>
                    <ProposalCount recordId={r.id} />
                    {progress && !strategy && (
                      <small>
                        {r.group
                          ? recordData[r.id]?.fields.Progress?.split(" ")[0] ||
                            "0%"
                          : r.status === "Shipped"
                            ? "100%"
                            : "0%"}
                      </small>
                    )}
                  </div>
                  <div className="ws-timecell">
                    <GridLines period={period} />
                    {placement ? (
                      <button
                        aria-label={"Open " + r.name}
                        title={r.name + " · " + dates}
                        aria-description={dates}
                        className={
                          "plan-range " +
                          (r.group
                            ? "groupbar"
                            : r.type === "Feature"
                              ? "bluebar"
                              : "greenbar")
                        }
                        style={placement}
                        onClick={() => open(find(r.id) || r)}
                      />
                    ) : (
                      <small className="plan-outside">
                        {ranges[i] ? "Outside view" : "Unscheduled"}
                      </small>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </main>
        <button className="ws-history" onClick={() => showHistory(!history)}>
          «　History
        </button>
        {history && (
          <aside className="ws-side">
            <h3>History</h3>
            <p>Current roadmap view</p>
            <button onClick={() => showHistory(false)}>Close</button>
          </aside>
        )}
      </div>
    </>
  );
}
function Portfolio({ route }) {
  const review = useReviewFilter();
  const { list, open, create, notify } = useSpace();
  const [zoom, setZoom] = useState("Fit"),
    [offset, setOffset] = useState(0),
    [customMonths, setCustomMonths] = useState(6);
  const initiatives = list("Initiative").slice(0, 4),
    releases = list("Release").filter((r) => !r.parking);
  const grouping = [[2], [4], [3, 5], [5]];
  const groups = initiatives
    .map((initiative, i) => ({
      initiative,
      milestones: grouping[i]
        .map((id) => releases.find((r) => r.releaseId === id))
        .filter((r) => r && review.includes(r.id)),
    }))
    .filter(({ milestones }) => !review.enabled || milestones.length);
  const period = timeWindow(
    [...initiatives, ...releases].map((r) => recordRange(r, recordData[r.id])),
    zoom,
    offset,
    customMonths,
  );
  const changeZoom = (z) => {
    setZoom(z);
    setOffset(0);
  };
  return (
    <>
      <Toolbar route={route} title="Portfolio roadmap">
        <Action label={ws} options={[ws]} onPick={() => {}} />
        <button onClick={() => notify("Roadmap refreshed")}>
          Refresh roadmap
        </button>
        <button onClick={() => create("Release")}>
          <I n="plus" /> Add release
        </button>
      </Toolbar>
      <main className="ws-scroll plan-portfolio">
        {review.enabled && (
          <ReviewOrder
            ids={groups.flatMap(({ milestones }) =>
              milestones.map((r) => r.id),
            )}
          />
        )}
        <div className="plan-timeline-tools">
          <strong>
            <I n="flag" /> Release milestones
          </strong>
          <TimeControls
            zoom={zoom}
            changeZoom={changeZoom}
            customMonths={customMonths}
            setCustomMonths={setCustomMonths}
            setOffset={setOffset}
          />
        </div>
        <div className="plan-portfolio-grid">
          <header>
            <strong>Initiative</strong>
            <PeriodCalendar period={period} />
          </header>
          {review.enabled && !groups.length && <ReviewEmpty />}
          {groups.map(({ initiative: r, milestones }) => (
            <section key={r.id}>
              <button className="plan-initiative" onClick={() => open(r)}>
                {r.name}
                <Tag>{r.status}</Tag>
              </button>
              <div>
                {milestones.map((release) => {
                  const range = recordRange(release, recordData[release.id]);
                  const marker =
                    range && barPlacement([range[1], range[1]], period);
                  return (
                    <div className="plan-milestone" key={release.id}>
                      <GridLines period={period} />
                      {marker && (
                        <i
                          className="plan-milestone-pin"
                          style={{ left: marker.left }}
                          aria-hidden="true"
                        />
                      )}
                      <div
                        className="plan-milestone-item"
                        style={
                          marker &&
                          (parseFloat(marker.left) > 50
                            ? { right: 100 - parseFloat(marker.left) + "%" }
                            : { left: marker.left })
                        }
                      >
                        <button
                          className={marker ? undefined : "plan-offstage"}
                          onClick={() => open(release)}
                        >
                          {marker && <I n="flag" size={11} />}
                          {release.name}
                          {marker ? (
                            <small>
                              {new Date(range[1]).toLocaleDateString("en", {
                                month: "short",
                                day: "numeric",
                                timeZone: "UTC",
                              })}
                            </small>
                          ) : (
                            " · " + (range ? "Outside view" : "Unscheduled")
                          )}
                        </button>
                        <ProposalCount recordId={release.id} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
// Existing saved planner positions use percentages of the original seven-month view.
const starterWindow = [Date.UTC(2026, 10, 1), Date.UTC(2027, 4, 31)];
const starterEnd = Date.UTC(2027, 5, 1);
function starterDay(x) {
  return starterWindow[0] + ((starterEnd - starterWindow[0]) * x) / 100;
}
export function Starter({ route }) {
  const review = useReviewFilter();
  const { list, open, create } = useSpace();
  const [mode, setMode] = useState("Releases"),
    [tab, setTab] = useState("Use existing"),
    [hide, setHide] = useState(false),
    [zoom, setZoom] = useState("Fit"),
    [collapsed, collapse] = useState(false);
  const [entries, save] = useLocal("starter-roadmap", [
    {
      id: "DEMO-11",
      name: "Navigation for safest routes",
      type: "Feature",
      x: 73,
    },
    {
      id: "DEMO-12",
      name: "Track my friends in real-time",
      type: "Feature",
      x: 46,
    },
  ]);
  const [offset, setOffset] = useState(0),
    [customMonths, setCustomMonths] = useState(6);
  const changeZoom = (z) => {
    setZoom(z);
    setOffset(0);
  };
  const positions = entries.map((r) => starterDay(r.x));
  const releaseGroup = mode === "Releases" ? list("Release")[0] : null;
  const visibleEntries = entries
    .map((r, i) => {
      const legacyId = Object.entries(recordData).find(
        ([id, v]) =>
          v.name === r.name &&
          (r.type === "Feature"
            ? /^DEMO-\d+$/.test(id)
            : id.startsWith("DEMO-R-")),
      )?.[0];
      const record = list(r.type).find(
        (v) => v.id === (r.id || legacyId) || v.name === r.name,
      );
      return { entry: r, record, index: i };
    })
    .filter(({ record }) => review.includes(record?.id));
  const showGroup =
    !review.enabled ||
    visibleEntries.length > 0 ||
    review.includes(releaseGroup?.id);
  const period = timeWindow(
    [starterWindow, ...positions.map((d) => [d, d])],
    zoom,
    offset,
    customMonths,
  );
  const [paletteQuery, setPaletteQuery] = useState("");
  function append(r, x = 40) {
    save((old) => [...old, { id: r.id, name: r.name, type: r.type, x }]);
  }
  const goalTypes = [
    "Goal",
    "Initiative",
    "Release",
    "Release phase",
    "Release milestone",
    "Feature",
  ];
  return (
    <>
      <Toolbar
        route={route}
        title="Starter roadmap"
        settings={{ mode, zoom, offset, customMonths }}
        restore={(s) => {
          setMode(s.mode || "Releases");
          setZoom(s.zoom || "Fit");
          setOffset(s.offset || 0);
          setCustomMonths(s.customMonths || 6);
        }}
      >
        <div onKeyDown={handleTabArrow} className="b-tabs b-view-tabs">
          {["Releases", "Features"].map((t) => (
            <button
              tabIndex={t === mode ? 0 : -1}
              aria-pressed={t === mode}
              key={t}
              onClick={() => setMode(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </Toolbar>
      <div className="ws-split">
        <div className="ws-scroll plan-planner">
          {review.enabled && (
            <ReviewOrder
              ids={[
                releaseGroup?.id,
                ...visibleEntries.map(({ record }) => record?.id),
              ]}
            />
          )}
          <div className="plan-timeline-tools">
            <strong>
              <I n="roadmap" /> Timeline
            </strong>
            <span>{visibleEntries.length} planned records</span>
            <TimeControls
              zoom={zoom}
              changeZoom={changeZoom}
              customMonths={customMonths}
              setCustomMonths={setCustomMonths}
              setOffset={setOffset}
            />
          </div>
          <div className="plan-planner-calendar">
            <strong>Planned work</strong>
            <PeriodCalendar period={period} />
          </div>
          <div
            className="ws-starter"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const payload = e.dataTransfer.getData("application/aha-record");
              if (!payload) return;
              let r;
              try {
                r = JSON.parse(payload);
              } catch {
                return;
              }
              const b = (
                e.currentTarget.querySelector(".plan-track") || e.currentTarget
              ).getBoundingClientRect();
              const fraction = Math.min(
                0.98,
                Math.max(0, (e.clientX - b.left) / b.width),
              );
              const at = period.start + fraction * (period.end - period.start);
              const x =
                ((at - starterWindow[0]) / (starterEnd - starterWindow[0])) *
                100;
              if (r.name) append(r, x);
              else create(r.type, (newRecord) => append(newRecord, x));
            }}
          >
            <span className="ws-swim">{ws}</span>
            <div className="ws-starterbox">
              {!showGroup && <ReviewEmpty />}
              {showGroup && (
                <header className="ws-starter-group">
                  {!review.enabled && (
                    <button
                      aria-label={collapsed ? "Expand group" : "Collapse group"}
                      onClick={() => collapse(!collapsed)}
                    >
                      {collapsed ? "▸" : "▾"}
                    </button>
                  )}
                  <button
                    disabled={review.enabled && !releaseGroup}
                    onClick={() =>
                      mode === "Releases"
                        ? open(releaseGroup)
                        : collapse(!collapsed)
                    }
                  >
                    {mode === "Releases" ? releaseGroup?.name : "Features"}
                  </button>
                  {mode === "Releases" && (
                    <ProposalCount recordId={releaseGroup?.id} />
                  )}
                </header>
              )}
              {(!collapsed || review.enabled) &&
                visibleEntries.map(({ entry: r, record, index: i }) => {
                  const placement = barPlacement(
                    [positions[i], positions[i]],
                    period,
                  );
                  return (
                    <div
                      className="ws-starterrow"
                      key={(r.id || r.name) + "-" + i}
                    >
                      <div className="plan-item-label">
                        <button
                          className="plan-row-name"
                          onClick={() => record && open(record)}
                        >
                          <small>{record?.id || r.type}</small>
                          {record?.name || r.name}
                        </button>
                        <ProposalCount recordId={record?.id} />
                      </div>
                      <div className="plan-track">
                        <GridLines period={period} />
                        {placement ? (
                          <button
                            title={record?.name || r.name}
                            aria-label={"Open " + (record?.name || r.name)}
                            style={
                              parseFloat(placement.left) > 75
                                ? {
                                    right:
                                      100 - parseFloat(placement.left) + "%",
                                  }
                                : { left: placement.left }
                            }
                            onClick={() => record && open(record)}
                          >
                            <I n="flag" size={11} />
                            <span>{record?.id || r.type}</span>
                          </button>
                        ) : (
                          <small className="plan-outside">Outside view</small>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
        <aside className={"ws-palette " + (hide ? "closed" : "")}>
          {!hide && (
            <>
              <h3 className="plan-palette-title">
                <I n="layers" /> Planning library
              </h3>
              <button
                className="primary"
                onClick={() => create("Workspace lane", append)}
              >
                Add workspace
              </button>
              <div onKeyDown={handleTabArrow} className="ws-tabs b-tabs">
                {["Create new", "Use existing"].map((t) => (
                  <button
                    key={t}
                    tabIndex={t === tab ? 0 : -1}
                    aria-pressed={t === tab}
                    onClick={() => setTab(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {tab === "Use existing" && (
                <input
                  type="search"
                  className="plan-library-search"
                  aria-label="Find roadmap records"
                  placeholder="Find records…"
                  value={paletteQuery}
                  onChange={(e) => setPaletteQuery(e.target.value)}
                />
              )}
              {(tab === "Create new"
                ? goalTypes.map((type) => ({ type }))
                : list(mode === "Releases" ? "Release" : "Feature").filter(
                    (r) =>
                      (r.id + " " + r.name)
                        .toLowerCase()
                        .includes(paletteQuery.toLowerCase()),
                  )
              ).map((r, i) => (
                <button
                  key={r.id || r.type}
                  className={"palette-item p" + (i % 6)}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData(
                      "application/aha-record",
                      JSON.stringify(r),
                    )
                  }
                  onClick={() => (r.name ? append(r) : create(r.type, append))}
                >
                  {r.id && <small>{r.id}</small>}
                  {r.name || r.type}
                </button>
              ))}
            </>
          )}
          <button onClick={() => setHide(!hide)}>
            {hide ? "«" : "»　Collapse"}
          </button>
        </aside>
      </div>
    </>
  );
}
export function FeatureRoadmap({ route }) {
  const review = useReviewFilter();
  const { list, open, create } = useSpace(),
    releases = list("Release").filter((r) => !r.parking && !r.historical);
  const [selection, select] = useState("All");
  const features = list("Feature");
  const groups = releases
    .filter((r) => selection === "All" || selection === r.name)
    .map((release) => {
      const scoped = features.filter((f) => f.release === release.releaseId);
      const visible = scoped.filter((f) => review.includes(f.id));
      const sets = Object.entries(
        Object.groupBy(visible, (f) => f.status),
      ).reverse();
      const sequence = sets.flatMap(([, items]) => items.map((f) => f.id));
      return { release, scoped, sequence, sets };
    })
    .filter(
      ({ release, sequence }) => review.includes(release.id) || sequence.length,
    );
  return (
    <>
      <Toolbar
        title="Features roadmap"
        route={route}
        primary="Add feature"
        onPrimary={() => create("Feature")}
      >
        <Action
          label="Visualize records in"
          options={["Board", "List", "Gantt"]}
          onPick={(s) =>
            go(s === "Gantt" ? "releases/gantt" : "features/" + s.toLowerCase())
          }
        />
        <Action
          label={
            "Releases: " +
            (selection === "All"
              ? releases.map((r) => r.name).join(", ")
              : selection)
          }
          options={["All", ...releases.map((r) => r.name)]}
          onPick={select}
        />
      </Toolbar>
      <div className="ws-scroll">
        <div className="ws-releasecards plan-scope">
          {review.enabled && !groups.length && <ReviewEmpty />}
          {review.enabled && (
            <ReviewOrder
              ids={groups.flatMap(({ release, sequence }) => [
                release.id,
                ...sequence,
              ])}
            />
          )}
          {groups.map(({ release: r, scoped, sequence, sets }) => {
            const shipped = scoped.filter((f) => f.status === "Shipped").length;
            return (
              <section key={r.id}>
                <header className="plan-release-head">
                  <small>
                    <I n="release" /> {formatDate(r.date) || "Unscheduled"}
                  </small>
                  <div className="plan-item-label">
                    <button onClick={() => open(r)}>{r.name}</button>
                    <ProposalCount recordId={r.id} />
                  </div>
                  <div className="delivery-meter">
                    <i
                      style={{
                        width:
                          (scoped.length
                            ? (shipped / scoped.length) * 100
                            : 0) + "%",
                      }}
                    />
                  </div>
                  <span>
                    {shipped} of {scoped.length} features shipped
                  </span>
                </header>
                <details className="plan-release-context">
                  <summary>Goals and initiatives</summary>
                  <article>
                    <small>Goals</small>
                    {list("Goal")
                      .slice(0, 1)
                      .map((g) => (
                        <p key={g.id}>{g.name}</p>
                      ))}
                    <small>Initiatives</small>
                    <p>{list("Initiative")[r.releaseId === 4 ? 1 : 2]?.name}</p>
                    <small>Workspace</small>
                    <p>{ws}</p>
                  </article>
                </details>
                {sets.map(([status, items]) => (
                  <details className="plan-release-group" key={status} open>
                    <summary>
                      {status}
                      <span className="lane-count">{items.length}</span>
                    </summary>
                    {items.map((f) => (
                      <div className="proposal-card" key={f.id}>
                        <button onClick={() => open(f, sequence)}>
                          <small>{f.id}</small>
                          {f.name}
                        </button>
                        <ProposalCount recordId={f.id} sequence={sequence} />
                      </div>
                    ))}
                  </details>
                ))}
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
export function Horizons({ route }) {
  const review = useReviewFilter();
  const { list, find, open } = useSpace();
  const [moves, save] = useLocal("horizons", {});
  const [tourDone, finish] = useLocal("horizons-intro-complete", false);
  const [step, setStep] = useState(0);
  const tour = [
    [
      "What is the Now, Next, Later roadmap?",
      "The Now, Next, Later roadmap lets you share your product plans without promising specific delivery time frames.",
    ],
    [
      "Include important context",
      "Edit your column titles or add a short description so your stakeholders understand what each column represents.",
    ],
    [
      "Organize your work",
      "Group your work by its parent record or workspace.",
    ],
    [
      "Customize your roadmap",
      "Include helpful information like status, tags or custom fields.",
    ],
  ];
  const labels = ["Now", "Next", "Later"];
  const dragged = useRef(null);
  const move = (id, index) => save((old) => ({ ...old, [id]: index }));
  const initialOrder = ref(route).tables[0][1].join("\n").split("\n");
  const features = list("Feature")
    .filter(
      (r) =>
        review.includes(r.id) &&
        r.status !== "Shipped" &&
        r.status !== "Will not implement",
    )
    .sort(
      (a, b) => initialOrder.indexOf(a.name) - initialOrder.indexOf(b.name),
    );
  const lanes = labels.map((_, i) =>
    features.filter(
      (r) =>
        (moves[r.id] ?? (r.release === 4 ? 1 : r.release === 5 ? 2 : 0)) === i,
    ),
  );
  return (
    <>
      <Toolbar
        title="Now, Next, Later Roadmap"
        route={route}
        primary="Create new roadmap"
        onPrimary={() => {
          setStep(0);
          finish(false);
        }}
      >
        <Action
          label="Group records by: None"
          options={["None", "Release"]}
          onPick={(x) => x === "Release" && go("roadmaps/features")}
        />
        <button onClick={() => go("features/list")}>Edit data</button>
      </Toolbar>
      {!tourDone && (
        <div className={"ws-roadmap-welcome step-" + step}>
          <div role="dialog" aria-label={tour[step][0]}>
            <button aria-label="Close tour" onClick={() => finish(true)}>
              ×
            </button>
            {step === 0 && (
              <img
                className="ws-tour-illustration"
                alt=""
                src="/assets/workspace/horizons-welcome.webp"
              />
            )}
            <h3>{tour[step][0]}</h3>
            <p>{tour[step][1]}</p>
            <div className="ws-tour-dots">
              {tour.map((_, i) => (
                <i key={i} className={step === i ? "active" : ""} />
              ))}
            </div>
            <div>
              {step > 0 && (
                <button onClick={() => setStep(step - 1)}>Back</button>
              )}
              <button
                className="primary"
                onClick={() =>
                  step === tour.length - 1 ? finish(true) : setStep(step + 1)
                }
              >
                {step === tour.length - 1
                  ? "Build Now, Next, Later roadmap"
                  : "Next"}
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="ws-horizons">
        {review.enabled && <ReviewOrder ids={lanes.flat().map((r) => r.id)} />}
        {review.enabled && !features.length && <ReviewEmpty />}
        {labels.map((name, i) => {
          const lane = lanes[i];
          if (review.enabled && !lane.length) return null;
          const sequence = lane.map((item) => item.id);
          return (
            <section
              key={name}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
              }}
              onDrop={(e) => {
                e.preventDefault();
                const id =
                  dragged.current || e.dataTransfer.getData("text/plain");
                if (find(id)) move(id, i);
                dragged.current = null;
              }}
            >
              <h3>
                {name} <span className="lane-count">{lane.length}</span>
              </h3>
              <small>{["FY26 Q4", "FY27 Q1", "FY27 Q2 and onward"][i]}</small>
              <hr />
              {lane.map((r) => (
                <article
                  className="plan-horizon-card"
                  key={r.id}
                  draggable
                  onDragStart={(e) => {
                    dragged.current = r.id;
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", r.id);
                  }}
                  onDragEnd={() => {
                    dragged.current = null;
                  }}
                >
                  <button onClick={() => open(r, sequence)}>
                    <small>{r.id}</small>
                    <strong>{r.name}</strong>
                  </button>
                  <div>
                    <Tag>{r.status}</Tag>
                    <ProposalCount recordId={r.id} sequence={sequence} />
                    <select
                      aria-label={"Move " + r.id + " to horizon"}
                      title="Move to horizon"
                      value={i}
                      onChange={(e) => move(r.id, Number(e.target.value))}
                    >
                      {labels.map((v, n) => (
                        <option value={n} key={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
