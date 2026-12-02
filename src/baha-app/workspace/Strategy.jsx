import { handleTabArrow } from "../baha/tabNavigation";
import React, { useState } from "react";
import { Toolbar, Action, Table } from "./Chrome";
import { ref, useSpace, useLocal, Tag, ws } from "./state";
import chartData from "./chartData.json";
import layoutData from "./layoutData.json";
import { I } from "../Icons";
const colors = ["#344ba2", "#38ad92", "#3b86b1", "#b7347a", "#9a945b"];
export function Matrix({ route, kind }) {
  const { list, open, create } = useSpace(),
    items = list(kind);
  const [selected, choose] = useState(items[0]?.id),
    [mode, setMode] = useState("Visualize"),
    [collapsed, collapse] = useState(false),
    [status, setStatus] = useState("All");
  const [points, save] = useLocal("positions-" + kind, {});
  const opts = [...new Set(items.map((r) => r.status))];
  const filtered = items.filter((r) => status === "All" || r.status === status);
  const idea = kind === "Idea";
  const title = idea
    ? ws + " idea priorities chart"
    : kind === "Goal"
      ? "Strategic goals"
      : "Initiatives";
  function drop(e) {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (!items.some((r) => r.id === id)) return;
    const b = e.currentTarget.getBoundingClientRect();
    save({
      ...points,
      [id]: [
        Math.max(6, Math.min(94, (100 * (e.clientX - b.x)) / b.width)),
        Math.max(4, Math.min(96, (100 * (e.clientY - b.y)) / b.height)),
      ],
    });
  }
  return (
    <>
      {idea && (
        <Toolbar title={title} route={route}>
          <Action
            label="Idea status"
            options={["All", ...opts]}
            onPick={setStatus}
          />
        </Toolbar>
      )}
      <div className="ws-split">
        {!collapsed && (
          <aside className="ws-side">
            <div className="ws-side-title">
              <span>
                {idea ? "Drag an idea and place it on the chart" : title}
              </span>
              <button
                className="primary"
                aria-label={"Add " + kind}
                onClick={() => create(kind)}
              >
                +
              </button>
              <button onClick={() => collapse(true)}>«</button>
            </div>
            {!idea && (
              <div className="ws-spread">
                <Action
                  label={mode}
                  options={["Visualize", "List"]}
                  onPick={setMode}
                />
                <small>
                  {filtered.length} of {items.length}
                </small>
                <Action
                  label="Filter"
                  options={["All", ...opts]}
                  onPick={setStatus}
                />
              </div>
            )}
            <hr />
            {filtered
              .filter(
                (r) =>
                  !idea || !(points[r.id] || chartData.points.Idea[r.name]),
              )
              .map((r, i) => (
                <button
                  key={r.id}
                  className={"ws-goal " + (selected === r.id ? "chosen" : "")}
                  style={{
                    "--tone":
                      r.status === "At risk"
                        ? "#f08877"
                        : r.status === "Some progress"
                          ? "#ffdf86"
                          : "#a8c88b",
                  }}
                  onClick={() => {
                    choose(r.id);
                    open(r);
                  }}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData("text/plain", r.id)
                  }
                >
                  <strong>
                    <span style={{ color: colors[i % 5] }}>
                      <I
                        n={kind === "Goal" ? "flag" : idea ? "idea" : "tree"}
                      />
                    </span>{" "}
                    {r.name}
                  </strong>
                  {r.description && <small>{r.description}</small>}
                  <Tag>{r.status}</Tag>
                </button>
              ))}
            <button className="ws-wide" onClick={() => create(kind)}>
              ⊕ Add {kind.toLowerCase()}
            </button>
          </aside>
        )}
        <main className="ws-matrix-main">
          {collapsed && (
            <button className="ws-reopen" onClick={() => collapse(false)}>
              »
            </button>
          )}
          {mode === "List" ? (
            <Table
              columns={["Name", "Status"]}
              rows={filtered.map((r) => [r.name, r.status])}
              onRow={(row) => open(items.find((r) => r.name === row[0]))}
            />
          ) : (
            <>
              <div
                className="ws-matrix"
                onDragOver={(e) => e.preventDefault()}
                onDrop={drop}
              >
                {["", "", "", ""].map((_, i) => (
                  <div key={i}>
                    {idea && ["BIG BETS", "EASY WINS", "LOSERS", "MAYBES"][i]}
                  </div>
                ))}
                {filtered
                  .filter(
                    (r) =>
                      !idea || points[r.id] || chartData.points.Idea[r.name],
                  )
                  .map((r, i) => {
                    const [x, y] = points[r.id] ||
                      chartData.points[kind][r.name] ||
                      [
                        [72, 12],
                        [73, 20],
                        [49, 48],
                        [58, 38],
                        [28, 68],
                      ][i] || [15 + ((i * 17) % 72), 8 + ((i * 13) % 81)];
                    return (
                      <button
                        key={r.id}
                        title={r.name}
                        className="ws-point"
                        style={{
                          left: x + "%",
                          top: y + "%",
                          transform:
                            x > 48
                              ? "translate(calc(-100% + 8px),-50%)"
                              : "translate(-7px,-50%)",
                          flexDirection: x > 48 ? "row" : "row-reverse",
                        }}
                        onClick={() => open(r)}
                        draggable
                        onDragStart={(e) =>
                          e.dataTransfer.setData("text/plain", r.id)
                        }
                      >
                        {r.name}
                        <i
                          style={{
                            background: idea
                              ? {
                                  Planned: "#fcc98d",
                                  Shipped: "#7bba34",
                                  "Will not implement": "#ddd",
                                  "Already exists": "#f0b2c6",
                                }[r.status] || "#ffe48e"
                              : colors[i % 5],
                          }}
                        >
                          <I
                            n={
                              idea ? "idea" : kind === "Goal" ? "flag" : "tree"
                            }
                            size={10}
                          />
                        </i>
                      </button>
                    );
                  })}
              </div>
              <div className="ws-yaxis">
                <span>High</span>
                <b>{idea ? "Impact" : "Value"}</b>
                <span>Low</span>
              </div>
              <div className="ws-xaxis">
                <span>{idea ? "High" : "Low"}</span>
                <b>Effort</b>
                <span>{idea ? "Low" : "High"}</span>
              </div>
            </>
          )}
        </main>
      </div>
    </>
  );
}
const visionLabels = [
  "Vision",
  "Customer Challenge",
  "Our Strengths",
  "Personas",
  "Market",
  "Competitors",
  "Go-To-Market",
  "Positioning",
  "Our Weaknesses",
];
const visionText = [
  "#1 Social Fitness Cycling Application",
  "Lack of motivation, inadequate training, safety concerns",
  "Experts in social fitness and cycling",
  "Competitive cyclists and recreational riders",
  "+100m",
  "Cyclometers and GPS units",
];
export function Vision({ route }) {
  const [format, setFormat] = useState("Circles");
  const [values, save] = useLocal("vision", visionText);
  const { ask, create, list } = useSpace();
  const edit = (i) =>
    ask(
      "Edit " + visionLabels[i],
      (v) => save(Object.assign([...values], { [i]: v })),
      { name: values[i] || visionLabels[i] },
    );
  return (
    <>
      <Toolbar title="Strategic vision" route={route} tools={false}>
        <Action
          label={"Graphic type: " + format}
          options={["Circles", "List"]}
          onPick={setFormat}
        />
      </Toolbar>
      <div className="ws-split">
        <aside className="ws-side">
          {[
            ["Center", 0, 1],
            ["Active", 1, 6],
            ["Hidden", 6, 9],
          ].map(([label, a, b]) => (
            <section key={label}>
              <h4>{label}</h4>
              <div className="ws-bin">
                {visionLabels.slice(a, b).map((t, j) => (
                  <button
                    key={t}
                    className="ws-chip"
                    style={{ borderLeftColor: colors[(a + j) % 5] }}
                    onClick={() => edit(a + j)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </section>
          ))}
          {list("Vision component").map((c) => (
            <p key={c.id}>{c.name}</p>
          ))}
          <button
            className="ws-wide"
            onClick={() => create("Vision component")}
          >
            ⊕ Add component
          </button>
        </aside>
        <div className="ws-scroll light">
          {format === "Circles" ? (
            <div className="ws-vision">
              <div className="ws-orbit" />
              {visionLabels.slice(0, 6).map((l, i) => (
                <button
                  key={l}
                  className={"ws-bubble b" + i}
                  onClick={() => edit(i)}
                >
                  <small>{l.toUpperCase()}</small>
                  {values[i]}
                </button>
              ))}
            </div>
          ) : (
            <div className="ws-padding">
              {visionLabels.map((t, i) => (
                <p key={t}>
                  <b>{t}</b>　{values[i]}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
export function StrategyOverview() {
  const { find, open, list } = useSpace();
  const data = ref("strategy/overview");
  const [history, setHistory] = useState(false),
    [show, showProperties] = useState(true);
  return (
    <>
      <header className="ws-workspacehead">
        <small>
          ▣ Workspace　 DEMO　　 Created by Rahul Singh on Nov 27, 2026
        </small>
        <h1>{ws}</h1>
      </header>
      <div className="ws-workspacedetail">
        <article className="ws-scroll ws-overview">
          <p>{data.text.split("\n\n")[1]}</p>
          <div className="rec-attachments">
            ♧　Add whiteboard　　 ♧　Attach files
          </div>
          <div onKeyDown={handleTabArrow} className="ws-tabs b-tabs">
            <button
              tabIndex={!history ? 0 : -1}
              aria-pressed={!history}
              onClick={() => setHistory(false)}
            >
              Related <small>14</small>
            </button>
            <button
              tabIndex={history ? 0 : -1}
              aria-pressed={history}
              onClick={() => setHistory(true)}
            >
              History
            </button>
          </div>
          {history && <p>Created by Rahul Singh on Nov 27, 2026</p>}
          {!history &&
            data.tables.slice(0, 3).map(([cols, ...rows], i) => (
              <section key={i}>
                <h3>
                  {["Goals", "Initiatives", "Releases"][i]}　{rows.length}
                </h3>
                <Table
                  columns={cols}
                  rows={rows}
                  onRow={(r) =>
                    open(
                      find(r[0]) ||
                        find(r[1]) || {
                          id: r[0],
                          name: r[1],
                          type: "Release",
                          status: r.at(-1),
                        },
                    )
                  }
                />
              </section>
            ))}
        </article>
        <aside className={"rec-overview " + (!show ? "collapsed" : "")}>
          <button
            aria-label="Toggle workspace overview"
            onClick={() => showProperties(!show)}
          >
            {show ? "»" : "«"}
          </button>
          {show && (
            <div className="rec-fields">
              {[
                ["Product line", "Fredwin Software (Demo)"],
                ["Owners", ""],
                ["Watchers", "No watchers"],
                ["Color", "🟥"],
                ["Logo", "Choose logo"],
              ].map(([k, v]) => (
                <div className="rec-field" key={k}>
                  <span>{k}</span>
                  <div>{v}</div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
export function StrategyCanvas({ route }) {
  const model = route.endsWith("models"),
    d = ref(route),
    kind = model ? "Model" : "Positioning";
  const [choices, save] = useLocal(route + "-edits", {}),
    [selected, setSelected] = useState(d.title);
  const { ask, create, list } = useSpace();
  const cells = layoutData[model ? "models" : "positioning"].flatMap((row) =>
    row.map((c) => ({
      ...c,
      span: row.length === 1 ? 6 : row.length === 3 ? 2 : 3,
    })),
  );
  return (
    <>
      <Toolbar
        title={d.headings[0][1]}
        primary={"Add " + kind.toLowerCase()}
        onPrimary={() => create(kind, (r) => setSelected(r.name))}
        tools={false}
      >
        <Action
          label={kind + " type: Any"}
          options={["Any", "Business"]}
          onPick={() => setSelected(d.title)}
        />
        <Action
          label="Time frame: Any"
          options={["Any", "2026", "2027"]}
          onPick={() => setSelected(d.title)}
        />
      </Toolbar>
      <div className="ws-split">
        <aside className="ws-side">
          <h3>{d.headings[0][1]}</h3>
          {[d.title, ...list(kind).map((r) => r.name)].map((n) => (
            <button
              className={"ws-modelcard " + (selected === n ? "chosen" : "")}
              key={n}
              onClick={() => setSelected(n)}
            >
              {n}
              <hr />
              <small>TYPE</small>Business
            </button>
          ))}
        </aside>
        <div className="ws-scroll light ws-canvas">
          <div className="ws-spread">
            <h1>{selected}</h1>
            <button
              onClick={() =>
                ask("Add component", (n) =>
                  save({
                    ...choices,
                    [selected]: [
                      ...(choices[selected] || []),
                      { name: n, text: "" },
                    ],
                  }),
                )
              }
            >
              Add component
            </button>
          </div>
          <div className="ws-canvasgrid">
            {[
              ...(selected === d.title
                ? cells.map((c) => ({
                    name: c.name,
                    text: c.body,
                    span: c.span,
                  }))
                : []),
              ...(choices[selected] || []),
            ].map((c, i) => (
              <article
                key={i}
                style={{
                  gridColumn: "span " + (c.span || 3),
                  borderTopColor: [
                    "#555",
                    "#849591",
                    "#71a99e",
                    "#a97963",
                    "#9b5271",
                  ][i % 5],
                }}
              >
                <h3>{c.name}</h3>
                <div
                  contentEditable
                  suppressContentEditableWarning
                  role="textbox"
                  aria-label={c.name}
                  onBlur={(e) =>
                    save({
                      ...choices,
                      [selected + "-" + i]: e.currentTarget.innerText,
                    })
                  }
                >
                  {choices[selected + "-" + i] ?? c.text}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
export function Profile({ route }) {
  const persona = route.endsWith("personas"),
    d = ref(route),
    kind = persona ? "Persona" : "Competitor",
    initial = persona ? "Paul" : "360 Tracker";
  const [name, select] = useState(initial);
  const { list, create } = useSpace();
  const details = persona
    ? ["Likes", "Dislikes", "Trusts information from", "Influence"]
    : ["Growth Rate", "Pricing"];
  const labels = persona
    ? [
        "PRODUCT KNOWLEDGE",
        "EDUCATION",
        "EXPERIENCE",
        "About",
        "Goals",
        "Challenges",
        "Responsibilities",
        "Skills",
      ]
    : [
        "EMPLOYEES",
        "REVENUE",
        "CUSTOMERS",
        "Mission",
        "Description",
        "Products",
        "Strengths",
        "Weaknesses",
        "Differentiators",
        "Recent News",
      ];
  const parts = d.text.split("Click to upload image")[1];
  const section = (key) => {
    const from = parts.indexOf("\n" + key + "\n");
    if (from < 0) return "";
    const start = from + key.length + 2;
    const tail = parts.slice(start);
    const end = [...details, ...labels]
      .map((s) => tail.indexOf("\n" + s + "\n"))
      .filter((i) => i >= 0);
    return tail
      .slice(0, end.length ? Math.min(...end) : undefined)
      .replace(/\s*Saving\s+Unable to save\s*/g, "\n")
      .replace(/[“\uFEFF]/g, "")
      .trim();
  };
  return (
    <>
      <Toolbar
        title={d.headings[0][1]}
        primary={"Add " + kind.toLowerCase()}
        onPrimary={() => create(kind, (r) => select(r.name))}
        tools={false}
      >
        {!persona && (
          <Action
            label="Current"
            options={["Current", "All"]}
            onPick={() => select(initial)}
          />
        )}
      </Toolbar>
      <div className="ws-split">
        <aside className="ws-side">
          <h4>⌄ Inherited {persona ? "personas" : "competitors"}</h4>
          <p>Fredwin Software (Demo)</p>
          <div className="ws-bin">
            {[initial, ...list(kind).map((r) => r.name)].map((n) => (
              <button className="ws-chip" key={n} onClick={() => select(n)}>
                {n}
              </button>
            ))}
          </div>
        </aside>
        <div className="ws-scroll light ws-padding">
          <article className="ws-profile">
            <div>
              {name === initial && (
                <img
                  src={
                    "/assets/workspace/" +
                    (persona ? "personas" : "competitors") +
                    ".jpg"
                  }
                  alt={name}
                />
              )}
              <h1>{name}</h1>
              {details.map((s) => (
                <section key={s}>
                  <b>{s}</b>
                  <p>{name === initial && section(s)}</p>
                </section>
              ))}
            </div>
            <main>
              {persona && <h1>“ Quote…</h1>}
              <div className="ws-profilefacts">
                {labels.slice(0, 3).map((s) => (
                  <section key={s}>
                    <small>{s}</small>
                    <p>{name === initial && section(s)}</p>
                  </section>
                ))}
              </div>
              {labels.slice(3).map((s) => (
                <section key={s}>
                  <h4>{s}</h4>
                  <p>{name === initial && section(s)}</p>
                </section>
              ))}
            </main>
          </article>
        </div>
      </div>
    </>
  );
}
