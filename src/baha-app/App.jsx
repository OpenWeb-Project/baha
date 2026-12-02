import React, { useEffect, useRef, useState } from "react";
import "@fontsource-variable/inter";
import { IntakeProvider } from "./baha/intake";
import { WorkspaceNav } from "./baha/Navigation";
import { WorkspaceProvider } from "./workspace/state";
import { WorkspaceScreen } from "./workspace/Screens";
import {
  currentRoute,
  go,
  showRecord,
  setNeedsReview,
} from "./workspace/navigation";
import "./workspace/workspace.css";
import { useReviewFilter, ReviewToggle } from "./baha/ReviewFilter";
import { PlanningViews } from "./baha/PlanningViews";
import { Board } from "./Board";
import { Close, FeatureForm, Modal, NameForm, Tour } from "./Panels";
import { I } from "./Icons";
import { readValue, writeValue, isDemo } from "./storage";
import {
  workspace,
  statuses,
  defaultView,
  releases as initialReleases,
  features,
} from "./data";
function useSaved(key, initial) {
  const [value, set] = useState(() => readValue("local:" + key, initial));
  useEffect(() => {
    writeValue("local:" + key, value);
  }, [key, value]);
  return [value, set];
}
const caret = <I n="caret" size={10} />;
export function App() {
  return (
    <IntakeProvider>
      <WorkspaceApp />
    </IntakeProvider>
  );
}
function WorkspaceApp() {
  const review = useReviewFilter();
  const [records, setRecords] = useSaved("features", isDemo() ? features : []),
    [releases, setReleases] = useSaved(
      "releases",
      isDemo() ? initialReleases : initialReleases.filter((r) => r.parking),
    ),
    [views, setViews] = useSaved("views", []);
  const [view, setView] = useState(() => {
      try {
        const shared = JSON.parse(
          new URLSearchParams(location.hash.slice(1)).get("view"),
        );
        return { ...defaultView, ...shared };
      } catch {
        return defaultView;
      }
    }),
    [title, setTitle] = useState("Features board");
  const [tour, setTour] = useState(null),
    [menu, setMenu] = useState(null),
    [modal, setModal] = useState(null),
    [toast, setToast] = useState("");
  const [route, setRoute] = useState(currentRoute);
  const isBoard = route === "features/board";
  useEffect(() => {
    const sync = () => {
      setRoute(currentRoute());
      setMenu(null);
      setModal(null);
      setTour(null);
    };
    window.addEventListener("popstate", sync);
    window.addEventListener("workspace-route", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("workspace-route", sync);
    };
  }, []);
  useEffect(() => {
    if (isBoard) document.title = "Features board | Baha";
  }, [isBoard]);
  const search = useRef(null);
  useEffect(() => {
    if (sessionStorage.getItem("baha-start-tour")) {
      sessionStorage.removeItem("baha-start-tour");
      go("features/board");
      setTour(0);
    }
  }, []);
  function doneTour() {
    setTour(null);
  }
  function close() {
    setModal(null);
    setMenu(null);
  }
  function set(field, value) {
    setView((v) => ({ ...v, [field]: value }));
    setMenu(null);
  }
  function openMenu(e, name) {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    setMenu((m) =>
      m?.name === name
        ? null
        : {
            name,
            style: {
              left: Math.min(r.left, window.innerWidth - 236),
              top: r.bottom + 2,
            },
          },
    );
  }
  function show(m) {
    setMenu(null);
    setModal(m);
  }
  function add(release = releases[0].id, status = 0) {
    show({ kind: "feature", release, status });
  }
  function editRelease(r) {
    show({ kind: "release", release: r });
  }
  function change(target, patch, before) {
    setRecords((rows) => {
      const old = rows.find((f) => f.id === target);
      if (!old) return rows;
      const updated = { ...old, ...patch };
      if (before === undefined || before === target)
        return rows.map((f) => (f.id === target ? updated : f));
      const rest = rows.filter((f) => f.id !== target);
      const pos = rest.findIndex((f) => f.id === before);
      rest.splice(pos < 0 ? rest.length : pos, 0, updated);
      return rest;
    });
  }
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2300);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    function handle(e) {
      if (e.key === "Escape") {
        if (tour !== null) doneTour();
        else if (modal) close();
        else if (menu) setMenu(null);
      }
      if (
        e.key === "/" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !modal &&
        tour === null &&
        !["INPUT", "SELECT", "TEXTAREA"].includes(
          document.activeElement.tagName,
        ) &&
        !document.activeElement.isContentEditable
      ) {
        e.preventDefault();
        search.current?.focus();
      }
    }
    const outside = (e) => {
      if (!e.target.closest(".menu") && !e.target.closest("[aria-expanded]"))
        setMenu(null);
    };
    window.addEventListener("keydown", handle);
    window.addEventListener("click", outside);
    return () => {
      window.removeEventListener("keydown", handle);
      window.removeEventListener("click", outside);
    };
  }, [menu, modal, tour]);
  const button = (label, content, cls = "") => (
    <button
      className={cls}
      aria-label={label}
      aria-expanded={menu?.name === label}
      onClick={(e) => openMenu(e, label)}
    >
      {content}
    </button>
  );
  const item = (label, fn) => (
    <button key={label} onClick={fn}>
      {label}
    </button>
  );
  const choice = (field, val, disabled = false) => (
    <button
      key={val}
      className="choice"
      disabled={disabled}
      onClick={() => set(field, val)}
    >
      <input
        type="radio"
        checked={view[field] === val}
        readOnly
        tabIndex={-1}
      />
      {val}
    </button>
  );
  function exportCsv() {
    const cell = (x) => '"' + String(x).replaceAll('"', '""') + '"';
    const rows = [
      ["Reference", "Name", "Status", "Release", "Product value"],
      ...records
        .filter(
          (f) =>
            review.includes("DEMO-" + f.id) &&
            (view.status === "All" || view.status === statuses[f.status]) &&
            ("DEMO-" + f.id + " " + f.name)
              .toLowerCase()
              .includes(view.query.toLowerCase()),
        )
        .map((f) => [
          "DEMO-" + f.id,
          f.name,
          statuses[f.status],
          releases.find((r) => r.id === f.release)?.name,
          f.score,
        ]),
    ];
    const url = URL.createObjectURL(
      new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], {
        type: "text/csv",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "features-board.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    close();
  }
  const shareUrl =
    location.origin +
    location.pathname +
    (review.enabled ? "?needsReview=1" : "") +
    "#" +
    new URLSearchParams({ view: JSON.stringify(view) });
  let content;
  switch (menu?.name) {
    case "Add":
      content = (
        <>
          {item("Feature", () => add())}
          {item("Release", () => show({ kind: "release" }))}
        </>
      );
      break;
    case "Columns":
      content = (
        <>
          {["Release", "Workflow status"].map((v) => choice("column", v))}
          <hr />
          <div className="menunote">
            Releases: All in {workspace}
          </div>
        </>
      );
      break;
    case "Rows":
      content = (
        <>
          {["None", "Assigned to user", "Epic", "Release", "Workspace"].map(
            (v) =>
              choice("row", v, v === "Release" && view.column === "Release"),
          )}
        </>
      );
      break;
    case "Customize view":
      content = (
        <>
          {item("Cards　 ›", () => setMenu({ ...menu, name: "Cards" }))}
          <hr />
          <div className="menunote">RECORD TYPE</div>
          <div className="menunote">
            <input type="radio" checked readOnly /> Features
          </div>
        </>
      );
      break;
    case "Cards":
      content = (
        <>
          {item((view.compact ? "✓　" : "") + "Compact cards", () =>
            set("compact", true),
          )}
          {item((!view.compact ? "✓　" : "") + "Expanded cards", () =>
            set("compact", false),
          )}
        </>
      );
      break;
    case "Edit filters":
      content = (
        <>
          <div className="menunote">Workflow status</div>
          {["All", ...statuses].map((v) => choice("status", v))}
        </>
      );
      break;
    case "Workspace":
      content = <>{item("✓　" + workspace, () => set("workspace", true))}</>;
      break;
    case "Views":
      content = (
        <>
          <div className="menunote">Saved views</div>
          {item("Features board", () => {
            setTitle("Features board");
            setView(defaultView);
            setNeedsReview(false);
            close();
          })}
          {views.map((v) =>
            item(v.name, () => {
              setView(v.view);
              setNeedsReview(Boolean(v.view.needsReview));
              setTitle(v.name);
              close();
            }),
          )}
          <hr />
          {item("Save view", () => show({ kind: "save" }))}
        </>
      );
      break;
    case "Share":
      content = (
        <>{item("Copy link to this view", () => show({ kind: "share" }))}</>
      );
      break;
    case "Export":
      content = (
        <>
          {item("Export to CSV", exportCsv)}
          {item("Print", () => {
            close();
            window.print();
          })}
        </>
      );
      break;
    case "Help":
      content = item("Take a tour of the features board", () => {
        close();
        go("features/board");
        setTour(0);
      });
      break;
  }
  return (
    <>
      <WorkspaceProvider
        records={records}
        releases={releases}
        updateFeature={change}
        updateRelease={(id, patch) =>
          setReleases((rows) =>
            rows.map((r) => (r.id === id ? { ...r, ...patch } : r)),
          )
        }
        addFeature={(defaults, after) =>
          show({
            kind: "feature",
            release: releases[0].id,
            status: 0,
            ...defaults,
            after,
          })
        }
        createRelease={(after) => show({ kind: "release", after })}
      >
        <div
          className="shell"
          inert={tour !== null || modal ? true : undefined}
        >
          <WorkspaceNav
            route={route}
            onTour={() => {
              go("features/board");
              setTour(0);
            }}
          />
          {isBoard ? (
            <>
              {" "}
              <section className="toolbar">
                <div className="titleline">
                  <h1>{title}</h1>
                  {button("Add", <>Add {caret}</>, "primary")}
                  <button onClick={() => show({ kind: "board" })}>
                    Create new board
                  </button>
                  <div className="spacer" />
                  {button("Share", "Share", "blue-text")}
                  <div className="joined">
                    {button("Views", <>Views {caret}</>)}
                    <button
                      className="primary"
                      onClick={() => show({ kind: "save" })}
                    >
                      Save view
                    </button>
                  </div>
                  {button("Export", <I n="export" />)}
                </div>
                <PlanningViews route={route} />
                <div className="filterline">
                  {button(
                    "Rows",
                    <>
                      <I n="rows" /> Rows {caret}
                    </>,
                  )}
                  {button(
                    "Columns",
                    <>
                      <I n="columns" />{" "}
                      {view.column === "Workflow status"
                        ? "By status"
                        : "By release"}{" "}
                      {caret}
                    </>,
                  )}
                  {button(
                    "Customize view",
                    <>
                      <I n="settings" /> {caret}
                    </>,
                  )}
                  <ReviewToggle enabled={review.enabled} />
                  {button("Edit filters", <I n="filter" />)}
                  {view.workspace && (
                    <div className="joined workspacefilter">
                      <button
                        aria-label="Remove filter"
                        onClick={() => set("workspace", false)}
                      >
                        <I n="remove" size={12} />
                      </button>
                      {button(
                        "Workspace",
                        <>
                          <span>{globalThis.__bahaWorkspaceName || "Fredwin Cycling"}</span> {caret}
                        </>,
                      )}
                    </div>
                  )}
                  {view.status !== "All" && (
                    <button onClick={() => set("status", "All")}>
                      {view.status} ×
                    </button>
                  )}
                  {button("Edit filters", <I n="plus" />, "filterplus")}
                  <div className="spacer" />
                  <label className="search">
                    <I n="search" />
                    <input
                      ref={search}
                      type="search"
                      aria-label="Search"
                      placeholder="Find a feature…"
                      value={view.query}
                      onChange={(e) => set("query", e.target.value)}
                    />
                  </label>
                </div>
              </section>
              <Board
                records={records}
                releases={releases}
                view={view}
                open={(f, sequence) => {
                  showRecord("DEMO-" + f, false, sequence);
                  close();
                }}
                add={add}
                openRelease={(r) => showRecord("DEMO-R-" + r.id)}
                editRelease={editRelease}
                newRelease={(parking) => show({ kind: "release", parking })}
                change={change}
                onMenu={openMenu}
                menu={menu}
                closeMenu={() => setMenu(null)}
              />
            </>
          ) : (
            <WorkspaceScreen key={route} route={route} />
          )}
          {button("Help", <I n="help" size={18} />, "chat bare")}
          {content && (
            <div
              className="menu"
              style={{
                ...menu.style,
                ...(menu.style.top > window.innerHeight - 30
                  ? { top: "auto", bottom: 60 }
                  : {}),
              }}
            >
              {content}
            </div>
          )}
        </div>
      </WorkspaceProvider>
      {modal?.kind === "feature" && (
        <FeatureForm
          initial={modal}
          releases={releases}
          close={close}
          save={(fields, more) => {
            const next = Math.max(...records.map((f) => f.id), 0) + 1;
            setRecords((list) => [
              ...list,
              {
                ...fields,
                id: next,
                score: 0,
                created: new Date().toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                }),
              },
            ]);
            modal.after?.({
              ...fields,
              type: "Feature",
              featureId: next,
              id: "DEMO-" + next,
            });
            if (!more) {
              close();
              showRecord("DEMO-" + next);
            } else setToast("Feature created");
          }}
        />
      )}
      {["save", "board", "release"].includes(modal?.kind) && (
        <NameForm
          title={
            modal.kind === "release"
              ? modal.release
                ? "Edit release"
                : modal.parking
                  ? "Add column"
                  : "Create release"
              : modal.kind === "save"
                ? "Save view"
                : "Create new board"
          }
          initial={modal.release || { parking: modal.parking }}
          isRelease={modal.kind === "release"}
          close={close}
          save={(name, date) => {
            if (modal.kind === "release") {
              if (modal.release)
                setReleases((rows) =>
                  rows.map((r) =>
                    r.id === modal.release.id ? { ...r, name, date } : r,
                  ),
                );
              else {
                const release = {
                  id: Math.max(0, ...releases.map((r) => r.id)) + 1,
                  name,
                  date,
                  parking: modal.parking,
                };
                setReleases((rows) => [...rows, release]);
                modal.after?.({
                  ...release,
                  id: "DEMO-R-" + release.id,
                  releaseId: release.id,
                  type: "Release",
                });
              }
            } else {
              const v =
                modal.kind === "board"
                  ? { ...defaultView }
                  : { ...view, needsReview: review.enabled };
              setViews((rows) => [
                ...rows.filter((x) => x.name !== name),
                { name, view: v },
              ]);
              setTitle(name);
              setView(v);
              setNeedsReview(Boolean(v.needsReview));
            }
            close();
            setToast("Saved");
          }}
        />
      )}
      {modal?.kind === "share" && (
        <Modal small title="Share view" close={close}>
          <div className="simpleform">
            <label>
              Local view link
              <input
                readOnly
                value={shareUrl}
                onFocus={(e) => e.target.select()}
              />
            </label>
          </div>
          <footer>
            <button
              className="primary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(shareUrl);
                  close();
                  setToast("Link copied");
                } catch {
                  setToast("Select and copy the link above");
                }
              }}
            >
              Copy link
            </button>
          </footer>
        </Modal>
      )}
      {tour !== null && (
        <Tour step={tour} next={() => setTour((t) => t + 1)} close={doneTour} />
      )}{" "}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  );
}
