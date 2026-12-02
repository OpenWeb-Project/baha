import React, { useRef, useState } from "react";
import { statuses, colors, workspace, formatDate } from "./data";
import { I } from "./Icons";

import { useReviewFilter, ReviewEmpty, ReviewOrder } from "./baha/ReviewFilter";
import { ProposalCount } from "./baha/ProposalCount";

function Card({ f, open, compact, dragging }) {
  const [accent, bg] = colors[f.status];
  return (
    <button
      className={"card" + (compact ? " compact" : "")}
      style={{ "--accent": accent, "--tint": bg }}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", String(f.id));
        e.dataTransfer.effectAllowed = "move";
        dragging.current = f.id;
      }}
      onDragEnd={() => (dragging.current = null)}
      onClick={() => open(f.id)}
    >
      <span className="cardmeta">
        <span className="plan-record-id">DEMO-{f.id}</span>
        <span className="spacer" />
        <span
          style={{
            color:
              f.release === 4 || f.id === 30
                ? "#bf646b"
                : f.id === 32 || f.id === 33
                  ? "#529dcc"
                  : "#b8a449",
          }}
        >
          <I n="tree" size={12} />
        </span>
        <span className="value" title={"Product value: " + f.score}>
          <I n="score" size={11} />
          {f.score}
        </span>
      </span>
      <span className="cardname">{f.name}</span>
      {!compact && (
        <span className="cardfoot">
          {statuses[f.status]}
          <span>{f.type}</span>
        </span>
      )}
    </button>
  );
}

export function Board({
  records,
  releases,
  view,
  open,
  add,
  openRelease,
  editRelease,
  newRelease,
  change,
  onMenu,
  menu,
  closeMenu,
}) {
  const [width, setWidth] = useState(315),
    [closed, setClosed] = useState(true),
    [dropping, setDropping] = useState(null);
  const review = useReviewFilter();
  const dragging = useRef(null),
    byStatus = view.column === "Workflow status";
  const match = records.filter(
    (f) =>
      review.includes("DEMO-" + f.id) &&
      (view.status === "All" || statuses[f.status] === view.status) &&
      `DEMO-${f.id} ${f.name}`.toLowerCase().includes(view.query.toLowerCase()),
  );
  const buckets = byStatus
    ? statuses.map((name, id) => ({ id, name }))
    : releases.filter((r) => review.enabled || !r.parking);
  const visibleBuckets = buckets.filter(
    (bucket) =>
      !review.enabled ||
      match.some((f) => (byStatus ? f.status : f.release) === bucket.id) ||
      (!byStatus &&
        review.includes("DEMO-R-" + bucket.id) &&
        view.status === "All" &&
        ("DEMO-R-" + bucket.id + " " + bucket.name)
          .toLowerCase()
          .includes(view.query.toLowerCase())),
  );
  function drop(e, bucket, before) {
    e.preventDefault();
    e.stopPropagation();
    const id = dragging.current;
    if (id == null) return;
    change(
      id,
      byStatus ? { status: bucket.id } : { release: bucket.id },
      before,
    );
    dragging.current = null;
    setDropping(null);
  }
  function groupLane(bucket) {
    const list = match.filter(
      (f) => (byStatus ? f.status : f.release) === bucket.id,
    );
    const groups = new Map();
    list.forEach((f) => {
      const row =
        view.row === "Workspace"
          ? workspace
          : view.row === "Epic"
            ? "No epic"
            : view.row === "Assigned to user"
              ? "Unassigned"
              : view.row === "Release"
                ? releases.find((r) => r.id === f.release)?.name
                : "";
      groups.set(row, [...(groups.get(row) || []), f]);
    });
    const sequence = [...groups.values()]
      .flat()
      .map((item) => "DEMO-" + item.id);
    return { bucket, list, groups, sequence };
  }
  const lanes = visibleBuckets.map(groupLane);
  function lane({ bucket, list, groups, sequence }, parking = false) {
    const key = (parking ? "p" : "c") + bucket.id;
    const shipped = list.filter((f) => statuses[f.status] === "Shipped").length;
    return (
      <section
        key={key}
        className={"lane " + (dropping === key ? "over" : "")}
        onDragOver={(e) => {
          if (dragging.current != null) {
            e.preventDefault();
            setDropping(key);
          }
        }}
        onDrop={(e) => drop(e, bucket)}
      >
        <div className="lanehead">
          <div className="lanetitle">
            <span
              className="lane-symbol"
              style={
                byStatus ? { background: colors[bucket.id][0] } : undefined
              }
            >
              {!byStatus && <I n={parking ? "inbox" : "release"} size={13} />}
            </span>
            {byStatus ? (
              <strong>{bucket.name}</strong>
            ) : (
              <button className="bare link" onClick={() => openRelease(bucket)}>
                {bucket.name}
              </button>
            )}
            <span className="lane-count">{list.length}</span>
            {!byStatus && <ProposalCount recordId={"DEMO-R-" + bucket.id} />}
            <button
              className="tiny"
              aria-label={"Options for " + bucket.name}
              onClick={(e) => onMenu(e, key)}
            >
              <I n="more" size={11} />
            </button>
          </div>
          <div className="lanemeta">
            <span>
              {bucket.date
                ? formatDate(bucket.date)
                : byStatus
                  ? "Workflow status"
                  : "Parking lot"}
            </span>
            {!byStatus && <span>{shipped} shipped</span>}
          </div>
          {!byStatus && (
            <div
              className="delivery-meter"
              aria-label={shipped + " of " + list.length + " shipped"}
            >
              <i
                style={{
                  width:
                    (list.length ? (shipped / list.length) * 100 : 0) + "%",
                }}
              />
            </div>
          )}
        </div>
        <div className="stack">
          {[...groups].map(([label, items]) => (
            <React.Fragment key={label}>
              {label && <div className="rowlabel">{label}</div>}
              {items.map((f) => (
                <div
                  className="proposal-card"
                  key={f.id}
                  onDrop={(e) => drop(e, bucket, f.id)}
                >
                  <Card
                    f={f}
                    open={(id) => open(id, sequence)}
                    compact={view.compact}
                    dragging={dragging}
                  />
                  <ProposalCount
                    recordId={"DEMO-" + f.id}
                    sequence={sequence}
                  />
                </div>
              ))}
            </React.Fragment>
          ))}
          <button
            className="addcard"
            onClick={() =>
              add(
                byStatus ? releases[0].id : bucket.id,
                byStatus ? bucket.id : 0,
              )
            }
          >
            <I n="plus" size={11} /> Add feature
          </button>
        </div>
        {menu?.name === key && (
          <div className="menu" style={menu.style}>
            <button
              onClick={() => {
                closeMenu();
                add(
                  byStatus ? releases[0].id : bucket.id,
                  byStatus ? bucket.id : 0,
                );
              }}
            >
              Add feature
            </button>
            {!byStatus && (
              <button
                onClick={() => {
                  closeMenu();
                  editRelease(bucket);
                }}
              >
                Edit release
              </button>
            )}
          </div>
        )}
      </section>
    );
  }
  return (
    <div className="board" onDragEnd={() => setDropping(null)}>
      {review.enabled && (
        <ReviewOrder
          ids={lanes.flatMap(({ bucket, sequence }) =>
            byStatus ? sequence : ["DEMO-R-" + bucket.id, ...sequence],
          )}
        />
      )}
      <div className="mainpane">
        {review.enabled && !visibleBuckets.length && <ReviewEmpty />}
        <div className="lanes">
          {lanes.map((group) => lane(group, Boolean(group.bucket.parking)))}
        </div>
      </div>
      {!byStatus && !review.enabled && (
        <aside
          style={{ width: closed ? 42 : width }}
          className={"parking" + (closed ? " is-folded" : "")}
        >
          <div
            className="resizer"
            role="separator"
            aria-label="Resize sidebar"
            tabIndex="0"
            onKeyDown={(e) => {
              if (e.key.startsWith("Arrow"))
                setWidth((w) =>
                  Math.min(
                    700,
                    Math.max(230, w + (e.key === "ArrowLeft" ? 20 : -20)),
                  ),
                );
            }}
            onDoubleClick={() => setWidth(315)}
            onPointerDown={(e) => {
              e.target.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (e.target.hasPointerCapture(e.pointerId)) {
                setClosed(false);
                setWidth(
                  Math.max(
                    230,
                    Math.min(
                      window.innerWidth - 240,
                      window.innerWidth - e.clientX,
                    ),
                  ),
                );
              }
            }}
          />
          <button
            className="collapse bare"
            aria-label={closed ? "Show parking lot" : "Hide parking lot"}
            onClick={() => setClosed(!closed)}
          >
            <I n={closed ? "expand" : "collapse"} />
            {closed && (
              <span>
                Parking lot ·{" "}
                {
                  match.filter((f) =>
                    releases.some((r) => r.parking && r.id === f.release),
                  ).length
                }
              </span>
            )}
          </button>
          {!closed && (
            <div className="parking-scroll">
              <div className="lanes">
                {releases
                  .filter((r) => r.parking)
                  .map((b) => lane(groupLane(b), true))}
                <button
                  className="bare addcolumn"
                  onClick={() => newRelease(true)}
                >
                  <I n="add" /> Add column
                </button>
              </div>
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
