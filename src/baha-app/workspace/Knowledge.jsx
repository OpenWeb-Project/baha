import { handleTabArrow } from "../baha/tabNavigation";
import React, { useState } from "react";
import { Toolbar, SearchInput, Table } from "./Chrome";
import { useSpace, useLocal, ref } from "./state";
import { I } from "../Icons";
import { go, slug } from "./navigation";
const wiki = "Fredwin Cycling product wiki",
  meeting = "Brainstorming meeting [9/10]",
  brainstorm = "Brainstorm: increase user engagement";
const folders = [
  [
    "🎯 Strategic planning",
    "This space is where we build-out early stage product plans for quarterly roadmap planning.",
    "Q1 prioritization",
    "Product team meeting: 01/19",
    "Brainstorm — increasing user engagement",
  ],
  [
    "👥 Team processes",
    "Internal workflows for security review, bug submission, prioritization and more.",
    "How to report a bug",
    "Interview best practices",
  ],
];
function Meeting() {
  return (
    <>
      <h3>Overview</h3>
      <Table
        columns={["Meeting leader", "Julie"]}
        rows={[
          ["Goal", "Brainstorm ideas to increase user engagement"],
          [
            "Considerations",
            "Customer feedback trends and impact to existing work in progress",
          ],
          ["Attendees", "Sarah, Percy, Jordon, Claire, Ashley"],
        ]}
      />
      <h3>Topics to explore</h3>
      <Table
        columns={["Topics", "Top ideas", "Solutions"]}
        rows={[
          [
            "Celebrate personal records",
            "Training streaks ⭐️, personal badges ⭐️",
            "Earn achievement badges based on common metrics",
          ],
          [
            "Creating communities with friends",
            "Share rides on social ⭐️, local meetups",
            "View leaderboard for favorite routes",
          ],
          [
            "Tips to achieve goals",
            "Coaching advice, training plan ⭐️",
            "Create a community forum for sharing advice",
          ],
          [
            "Personal record definitions",
            "Elevation gain, maximum wattage",
            "Share PRs on social channels",
          ],
        ]}
      />
      <h3>Next steps</h3>
      <Table
        columns={["Description", "Person responsible", "Due date"]}
        rows={[
          [
            "Refine the solution to support celebrating personal records",
            "Sarah",
            "9/16",
          ],
          [
            "Identify steps required to implement a community forum",
            "Percy",
            "9/30",
          ],
          ["Schedule follow-up meeting", "Julie", "10/5"],
        ]}
      />
    </>
  );
}
function Whiteboard({ name, template }) {
  const [notes, save] = useLocal("whiteboard-" + name, []);
  const { ask } = useSpace();
  return (
    <div
      className="ws-whiteboard"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        const id = e.dataTransfer.getData("text/plain");
        const b = e.currentTarget.getBoundingClientRect();
        save(
          notes.map((n) =>
            n.id === id
              ? {
                  ...n,
                  x: Math.max(0, ((e.clientX - b.left) / b.width) * 100 - 6),
                  y: Math.max(0, e.clientY - b.top - 20),
                }
              : n,
          ),
        );
      }}
    >
      <div className="ws-spread">
        <h2>{name}</h2>
        <button
          onClick={() =>
            ask("Add sticky note", (text) =>
              save([
                ...notes,
                {
                  id: crypto.randomUUID(),
                  text,
                  x: 8 + (notes.length % 4) * 17,
                  y: 130 + Math.floor(notes.length / 4) * 90,
                },
              ]),
            )
          }
        >
          Add sticky note
        </button>
      </div>
      {template && template !== "Blank" && (
        <img
          className="ws-boardtemplate"
          alt={template}
          src={"/assets/workspace/template-" + slug(template) + ".png"}
        />
      )}
      {notes.map((n) => (
        <button
          className="ws-sticky"
          draggable
          onDragStart={(e) => e.dataTransfer.setData("text/plain", n.id)}
          style={{ left: n.x + "%", top: n.y }}
          key={n.id}
          onClick={() =>
            ask(
              "Edit sticky note",
              (text) =>
                save(notes.map((a) => (a.id === n.id ? { ...a, text } : a))),
              { name: n.text },
            )
          }
        >
          {n.text}
        </button>
      ))}
    </div>
  );
}
export function Knowledge({ route }) {
  const { list, create, ask, info } = useSpace();
  const [which, pick] = useState(route.endsWith("documents") ? wiki : ""),
    [q, setQ] = useState(""),
    [expanded, expand] = useState(false),
    [tab, setTab] = useState("Overview");
  const [notes, setNotes] = useLocal("doc-content", {}),
    [extra, setExtra] = useLocal("doc-tree", []);
  const all = [wiki, meeting, brainstorm, ...extra.map((x) => x.name)];
  const show = (name) => {
    pick(name);
    setTab("Overview");
  };
  const isBoard =
    which === brainstorm ||
    extra.find((x) => x.name === which)?.type === "Whiteboard";
  function newDoc(type = "Note", template) {
    ask(
      "Create " + type.toLowerCase(),
      (name) => {
        setExtra((old) => [...old, { name, type, template }]);
        show(name);
      },
      { name: template && template !== "Blank" ? template : "" },
    );
  }
  return (
    <>
      <Toolbar
        title="Workspace documents"
        primary="Add"
        onPrimary={() => newDoc()}
        search="Search documents"
        onSearch={setQ}
        tools={false}
      />
      <div className="ws-split">
        <aside className="ws-docside">
          <SearchInput
            value={q}
            onChange={setQ}
            placeholder="Filter by title"
          />
          <div className="ws-tree">
            {all
              .filter((n) => n.toLowerCase().includes(q.toLowerCase()))
              .map((n) => (
                <div key={n} className={which === n ? "active" : ""}>
                  {n === wiki && (
                    <button
                      aria-label="Expand wiki"
                      onClick={() => expand(!expanded)}
                    >
                      {expanded ? "⌄" : "›"}
                    </button>
                  )}
                  <button onClick={() => show(n)}>
                    {n === wiki ? "🚴‍♂️" : n === brainstorm ? "♧" : "▤"}　{n}
                  </button>
                </div>
              ))}
            {(expanded || q) &&
              folders
                .flatMap(([f, , ...docs]) => [f, ...docs])
                .filter((n) => n.toLowerCase().includes(q.toLowerCase()))
                .map((n) => (
                  <button key={n} onClick={() => show(n)}>
                    {n}
                  </button>
                ))}
          </div>
          <div className="ws-docfoot">
            <b>Publish your product information</b>
            <p>
              <button
                className="ws-textlink"
                onClick={() => go("knowledge/management")}
              >
                Learn more
              </button>{" "}
              about creating a knowledge base
            </p>
          </div>
        </aside>
        <main className="ws-scroll">
          {which ? (
            isBoard ? (
              <Whiteboard
                name={which}
                template={extra.find((x) => x.name === which)?.template}
              />
            ) : (
              <div className="ws-document">
                <div className="ws-spread">
                  <h1>
                    {which === wiki ? "🚴‍♂️　" : ""}
                    {which}
                  </h1>
                  <button
                    className="primary"
                    onClick={() =>
                      info(
                        "Share document",
                        <p>{which} is saved in this browser.</p>,
                      )
                    }
                  >
                    Share
                  </button>
                  <button
                    aria-label="Print document"
                    onClick={() => window.print()}
                  >
                    <I n="export" />
                  </button>
                </div>
                {which === meeting && <Meeting />}
                <textarea
                  aria-label="Document content"
                  className="ws-note"
                  value={notes[which] || ""}
                  placeholder="Type your note here"
                  onChange={(e) =>
                    setNotes({ ...notes, [which]: e.target.value })
                  }
                />
                <button className="bare" onClick={() => newDoc("Whiteboard")}>
                  ♧　Add whiteboard
                </button>
                {which === wiki && (
                  <>
                    <h3>Folders</h3>
                    <div className="ws-folders">
                      {folders.map(([f, desc, ...docs]) => (
                        <article key={f}>
                          <button
                            onClick={() => {
                              expand(true);
                              show(f);
                            }}
                          >
                            {f}
                          </button>
                          <p>{desc}</p>
                          {docs.map((n) => (
                            <button key={n} onClick={() => show(n)}>
                              ▤　{n}
                            </button>
                          ))}
                          <p>{docs.length} documents</p>
                        </article>
                      ))}
                    </div>
                  </>
                )}
                {folders.some((f) => f[0] === which) &&
                  folders
                    .find((f) => f[0] === which)
                    .slice(2)
                    .map((n) => (
                      <button key={n} onClick={() => show(n)}>
                        {n}
                      </button>
                    ))}
                <div onKeyDown={handleTabArrow} className="ws-tabs b-tabs">
                  {["Overview", "Comments", "To-dos", "Related", "History"].map(
                    (t) => (
                      <button
                        key={t}
                        tabIndex={t === tab ? 0 : -1}
                        aria-pressed={t === tab}
                        onClick={() => setTab(t)}
                      >
                        {t}
                      </button>
                    ),
                  )}
                </div>
                {tab === "Overview" ? (
                  <Table
                    columns={[
                      "Watchers",
                      which === wiki ? "Rahul Singh" : "No watchers",
                    ]}
                    rows={[
                      ["Date", ""],
                      ["Tags", "Add tags"],
                    ]}
                  />
                ) : (
                  <div className="ws-padding">
                    {(notes[which + tab] || []).map((v, i) => (
                      <p key={i}>{v}</p>
                    ))}
                    <button
                      onClick={() =>
                        ask("Add " + tab.toLowerCase(), (v) =>
                          setNotes({
                            ...notes,
                            [which + tab]: [...(notes[which + tab] || []), v],
                          }),
                        )
                      }
                    >
                      Add {tab.toLowerCase()}
                    </button>
                  </div>
                )}
              </div>
            )
          ) : route.endsWith("whiteboards") ? (
            <div className="ws-gallery">
              <h2>Create a whiteboard</h2>
              <div>
                {["Blank", ...ref(route).images.map((i) => i[0])]
                  .filter(Boolean)
                  .map((t) => (
                    <button key={t} onClick={() => newDoc("Whiteboard", t)}>
                      <span>
                        {t !== "Blank" && (
                          <img
                            src={
                              "/assets/workspace/template-" + slug(t) + ".png"
                            }
                            alt={t}
                          />
                        )}
                      </span>
                      ♧ {t}
                    </button>
                  ))}
              </div>
            </div>
          ) : (
            <div className="ws-illustrated-empty">
              <img alt="" src="/assets/workspace/prototype-illustration.svg" />
              <div>
                <h2>Create a prototype with Baha</h2>
                <p>
                  Chat with Baha, our AI assistant to generate your prototype in
                  seconds.
                </p>
                <button
                  className="primary"
                  onClick={() => go("personal/ai-assistant")}
                >
                  Create prototype
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
