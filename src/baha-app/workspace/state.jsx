import React, { useEffect, useState, useSyncExternalStore } from "react";
import { WorkspaceContext, useLocal } from "./context";
export { useSpace, useLocal } from "./context";
import { RecordDetail } from "./RecordDetail";
import detailData from "./recordData.json";
import { showRecord, closeRecord, recordLocation } from "./navigation";
import reference from "./reference.json";
import { NameForm, Modal } from "../Panels";
import { workspace, statuses } from "../data";
import { isDemo } from "../storage";
export const ws = workspace;
export const ref = (key) =>
  reference[key] ||
  reference[key.startsWith("ideas/") ? "ideas/people" : "ideas/list"];
export const statusColors = {
  "Future consideration": "#ffe198",
  Planned: "#ffc38b",
  "Will not implement": "#ddd",
  Shipped: "#83b64d",
  "Already exists": "#f0aac3",
  "Needs review": "#aed1ed",
  "On track": "#bad4a1",
  "At risk": "#f7b7aa",
  "Some progress": "#ffdc97",
  "Not started": "#ddd",
};
export const ideaStates = [
  "Needs review",
  "Future consideration",
  "Already exists",
  "Will not implement",
  "Planned",
  "Shipped",
];
const overview = ref("strategy/overview").tables;
export const seedIdeas = ref("ideas/list")
  .tables[0].slice(1)
  .filter((r) => r[1]?.startsWith("DEMO-I-"))
  .map((r) => ({
    id: r[1],
    name: r[2],
    status: r[4],
    date: r[7],
    votes: Number(r[8]) || 0,
    type: "Idea",
  }));
export const seedGoals = overview[0].slice(1).map((r, i) => ({
  id: "DEMO-G-" + (i + 1),
  name: r[1],
  status: r[2],
  type: "Goal",
  description: [
    "+50% market share",
    "+$50M revenue",
    "#1 rated in iOS and Android marketplaces",
    "+100 partners",
  ][i],
}));
export const seedInitiatives = overview[1].slice(1).map((r) => ({
  id: r[0],
  name: r[1],
  date: r[2] + " — " + r[3],
  status: r[4],
  type: "Initiative",
}));
export function Tag({ children }) {
  return (
    <span
      className="ws-tag"
      style={{
        background: statusColors[children]
          ? statusColors[children] + "88"
          : "#eee",
      }}
    >
      {children}
    </span>
  );
}
const recordEvents = ["record-navigation", "workspace-route", "popstate"];
function subscribeRecord(listener) {
  recordEvents.forEach((event) => window.addEventListener(event, listener));
  return () =>
    recordEvents.forEach((event) =>
      window.removeEventListener(event, listener),
    );
}
const historical = detailData["DEMO-R-2"];
export function WorkspaceProvider({
  children,
  records,
  releases,
  updateFeature,
  addFeature,
  updateRelease,
  createRelease,
}) {
  const [stored, save] = useLocal(
    "records",
    isDemo()
      ? { Idea: seedIdeas, Goal: seedGoals, Initiative: seedInitiatives }
      : { Idea: [], Goal: [], Initiative: [] },
  );
  const [modal, setModal] = useState(null),
    [selected, setSelected] = useState(null),
    [toast, message] = useState("");
  const [reviewOrder, setReviewOrder] = useState([]);
  const [savedViews, setSavedViews] = useLocal("saved-views", []);
  const featureRows = ref("features/list")
    .tables[0].slice(1)
    .filter((r) => isDemo() && /^DEMO-\d+$/.test(r[1]));
  useSyncExternalStore(
    subscribeRecord,
    () => location.pathname + location.search,
  );
  const locationState = recordLocation();
  const features = records.map((f) => ({
    ...f,
    id: "DEMO-" + f.id,
    featureId: f.id,
    featureType: f.type,
    type: "Feature",
    status: statuses[f.status],
    description:
      f.descriptionEdited || f.description
        ? f.description
        : detailData["DEMO-" + f.id]?.description,
  }));
  for (const row of featureRows) {
    if (features.some((f) => f.id === row[1])) continue;
    const source = detailData[row[1]];
    features.push({
      id: row[1],
      name: row[2],
      type: "Feature",
      featureType: source?.fields.Type || row[3],
      status: row[4],
      date: row[6],
      score: Number(source?.fields["Product value"]) || 0,
      description: source?.description,
      release: Number(source?.fields.Release?.match(/DEMO-R-(\d+)/)?.[1]),
      ...stored.Feature?.find((f) => f.id === row[1]),
    });
  }
  const releaseList = [
    ...releases,
    ...(isDemo() && !releases.some((r) => r.id === 2)
      ? [{ id: 2, name: historical.name, historical: true }]
      : []),
  ].map((r) => ({
    ...r,
    id: "DEMO-R-" + r.id,
    releaseId: r.id,
    type: "Release",
    description: r.description ?? detailData["DEMO-R-" + r.id]?.description,
    status:
      r.status ||
      detailData["DEMO-R-" + r.id]?.fields.Status ||
      "Under consideration",
    ...(r.historical
      ? stored.Release?.find((v) => v.id === "DEMO-R-" + r.id)
      : {}),
  }));
  function list(type) {
    if (type === "Feature") return features;
    if (type === "Release") return releaseList;
    if (type === "Idea")
      return (stored.Idea || []).map((r) => ({
        ...r,
        description: r.description ?? detailData[r.id]?.description,
        score:
          r.score ?? Number(detailData[r.id]?.fields["Product value"] || 0),
      }));
    return stored[type] || [];
  }
  function put(record) {
    if (record.type === "Feature" && record.featureId) {
      const { id, type, featureId, featureType, status, ...rest } = record;
      updateFeature(featureId, {
        ...rest,
        type: featureType,
        status: statuses.indexOf(status),
      });
      return;
    }
    if (record.type === "Release" && !record.historical) {
      const { id, type, releaseId, ...patch } = record;
      updateRelease(releaseId, patch);
      return;
    }
    save((all) => {
      const rows = all[record.type] || [];
      return {
        ...all,
        [record.type]: rows.some((r) => r.id === record.id)
          ? rows.map((r) => (r.id === record.id ? record : r))
          : [...rows, record],
      };
    });
  }
  function open(record, sequence) {
    if (!record) return;
    if (["Feature", "Idea", "Release"].includes(record.type)) {
      setSelected(null);
      showRecord(record.id, false, sequence);
    } else setSelected(record);
  }
  function find(name) {
    return [
      ...features,
      ...releaseList,
      ...list("Idea"),
      ...Object.values(stored).flat(),
    ].find((r) => r.id === name || r.name === name);
  }
  const activeRecord = locationState.id && find(locationState.id);
  function create(type, after, defaults = {}) {
    if (type === "Feature") {
      addFeature(defaults, after);
      return;
    }
    if (type === "Release") {
      createRelease(after);
      return;
    }
    setModal({ title: "Create " + type.toLowerCase(), type, after, defaults });
  }
  function notify(text) {
    message(text);
  }
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => message(""), 2600);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    const close = () => {
      setSelected(null);
      setModal(null);
    };
    const esc = (e) => {
      if (e.key === "Escape") {
        if (
          !document.querySelector(".modal") &&
          recordLocation().id &&
          !recordLocation().full
        )
          closeRecord();
        close();
      }
    };
    window.addEventListener("workspace-route", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("workspace-route", close);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  return (
    <WorkspaceContext.Provider
      value={{
        list,
        put,
        open,
        find,
        create,
        notify,
        saveView: (route, settings, apply) =>
          setModal({
            title: "Save view",
            after: (name) => {
              setSavedViews((v) => [
                ...v.filter((s) => s.name !== name || s.route !== route),
                { name, route, settings },
              ]);
              apply?.(name);
              notify("View saved");
            },
          }),
        savedViews,
        reviewOrder,
        setReviewOrder,
        ask: (title, after, initial) => setModal({ title, after, initial }),
        info: (title, body) => setModal({ title, body }),
        releases,
        records,
      }}
    >
      {children}
      {activeRecord && (
        <RecordDetail
          key={activeRecord.id + locationState.full}
          record={activeRecord}
          full={locationState.full}
          showProposals={locationState.proposals}
        />
      )}
      {selected && (
        <RecordEditor
          key={selected.id}
          record={selected}
          onClose={() => setSelected(null)}
          onSave={(v) => {
            put(v);
            setSelected(null);
            notify("Changes saved");
          }}
        />
      )}
      {modal &&
        (modal.body ? (
          <Modal small title={modal.title} close={() => setModal(null)}>
            <div className="simpleform">{modal.body}</div>
            <footer>
              <button onClick={() => setModal(null)}>Close</button>
            </footer>
          </Modal>
        ) : (
          <NameForm
            small
            initial={modal.initial}
            title={modal.title}
            close={() => setModal(null)}
            save={(name) => {
              if (modal.type) {
                const type = modal.type;
                const max = Math.max(
                  0,
                  ...list(type).map(
                    (x) => Number(String(x.id).split("-").pop()) || 0,
                  ),
                );
                const item = {
                  id:
                    "DEMO-" +
                    (type === "Idea"
                      ? "I"
                      : type === "Initiative"
                        ? "S"
                        : type === "Goal"
                          ? "G"
                          : type.toUpperCase().replace(/ /g, "-")) +
                    "-" +
                    (max + 1),
                  name,
                  type,
                  createdBy: globalThis.__bahaUserName || "Workspace Member",
                  status: type === "Idea" ? "Needs review" : "Not started",
                  date: new Date().toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  }),
                  votes: 0,
                  ...modal.defaults,
                };
                put(item);
                modal.after?.(item);
                notify(type + " created");
              } else modal.after?.(name);
              setModal(null);
            }}
          />
        ))}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </WorkspaceContext.Provider>
  );
}
function RecordEditor({ record, onSave, onClose }) {
  const [r, set] = useState(record);
  const field = (k, v) => set({ ...r, [k]: v });
  return (
    <aside className="drawer ws-drawer" role="dialog" aria-label={record.name}>
      <div className="drawertop">
        <b>{r.type}</b> {r.id}
        <div className="spacer" />
        <button aria-label="Close record" onClick={onClose}>
          ×
        </button>
      </div>
      <form
        className="detailbody"
        onSubmit={(e) => {
          e.preventDefault();
          if (r.name.trim()) onSave(r);
        }}
      >
        <label>
          Name
          <input
            required
            value={r.name}
            onChange={(e) => field("name", e.target.value)}
          />
        </label>
        <label>
          Description
          <textarea
            value={r.description || ""}
            onChange={(e) => field("description", e.target.value)}
            placeholder="Add description"
          />
        </label>
        <h4>OVERVIEW</h4>
        <label>
          Status
          <select
            value={r.status || "Not started"}
            onChange={(e) => field("status", e.target.value)}
          >
            {[
              ...new Set([
                r.status,
                ...(r.type === "Idea"
                  ? ideaStates
                  : r.type === "Feature"
                    ? statuses
                    : [
                        "Not started",
                        "On track",
                        "Some progress",
                        "At risk",
                        "Achieved",
                      ]),
              ]),
            ]
              .filter(Boolean)
              .map((x) => (
                <option key={x}>{x}</option>
              ))}
          </select>
        </label>
        <div className="detailrow">
          <span>Workspace</span>
          {workspace}
        </div>
        {r.date && (
          <div className="detailrow">
            <span>Date</span>
            {r.date}
          </div>
        )}
        {r.type === "Idea" && (
          <div className="detailrow">
            <span>Votes</span>
            {r.votes}
          </div>
        )}
        <footer>
          <button className="primary">Save changes</button>
        </footer>
      </form>
    </aside>
  );
}
