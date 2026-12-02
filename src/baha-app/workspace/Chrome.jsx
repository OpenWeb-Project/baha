import { ReviewToggle, useReviewFilter } from "../baha/ReviewFilter";
import { supportsReviewFilter, setNeedsReview } from "./navigation";
import { PlanningViews } from "../baha/PlanningViews";
import React, { useState, useRef, useEffect } from "react";

import { useSpace } from "./state";
import { I } from "../Icons";

export function Action({ label, options, onPick, children }) {
  const [expanded, setExpanded] = useState(false);
  const ref = useRef();
  useEffect(() => {
    const out = (e) => {
      if (!ref.current?.contains(e.target)) setExpanded(false);
    };
    const esc = (e) => {
      if (e.key === "Escape") setExpanded(false);
    };
    document.addEventListener("pointerdown", out);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", out);
      document.removeEventListener("keydown", esc);
    };
  }, []);
  return (
    <span className="ws-action" ref={ref}>
      <button aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {children || label} <I n="caret" size={9} />
      </button>
      {expanded && (
        <span className="ws-pop">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => {
                onPick(opt);
                setExpanded(false);
              }}
            >
              {opt}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}
export function Toolbar({
  title,
  primary,
  onPrimary,
  children,
  tools = true,
  search,
  onSearch,
  route,
  settings = {},
  restore,
  onVisualize,
}) {
  const { saveView, savedViews, info, notify } = useSpace();
  const [caption, setCaption] = useState("");
  const reviewable = supportsReviewFilter(route);
  const { enabled } = useReviewFilter();
  const views = savedViews.filter((v) => v.route === route);
  return (
    <header className={"ws-toolbar " + (!children ? "short" : "")}>
      <div className="titleline">
        <h1 title={caption || title}>{caption || title}</h1>
        {primary && (
          <button className="primary" onClick={onPrimary}>
            {primary}
          </button>
        )}
        <span className="spacer" />
        {search != null && (
          <label className="search">
            <I n="search" />
            <input
              type="search"
              placeholder={search}
              aria-label={search}
              onChange={(e) => onSearch(e.target.value)}
            />
          </label>
        )}
        {tools && (
          <>
            <button
              className="blue-text"
              onClick={() =>
                info(
                  "Share view",
                  <label>
                    Local view link
                    <input
                      readOnly
                      value={location.href}
                      onFocus={(e) => e.target.select()}
                    />
                  </label>,
                )
              }
            >
              Share
            </button>
            <div className="joined">
              <Action
                label="Views"
                options={[title, ...views.map((v) => v.name)]}
                onPick={(n) => {
                  setCaption(n === title ? "" : n);
                  const saved = views.find((v) => v.name === n)?.settings || {};
                  restore?.(saved);
                  if (reviewable) setNeedsReview(Boolean(saved.needsReview));
                }}
              />
              <button
                className="primary"
                onClick={() =>
                  saveView(
                    route,
                    reviewable
                      ? { ...settings, needsReview: enabled }
                      : settings,
                    setCaption,
                  )
                }
              >
                {route === "ideas/overview" ? "Save dashboard" : "Save view"}
              </button>
            </div>
            <button aria-label="Print view" onClick={() => window.print()}>
              <I n="export" />
            </button>
          </>
        )}
      </div>
      {[
        "ideas/board",
        "features/list",
        "ideas/list",
        "features/prioritization",
        "ideas/prioritization",
        "roadmaps/features",
        "roadmaps/starter",
        "roadmaps/now-next-later",
        "roadmaps/strategy",
        "roadmaps/portfolio",
        "releases/gantt",
      ].includes(route) && <PlanningViews route={route} />}
      {(reviewable || children) && (
        <div className="ws-filters">
          {reviewable && <ReviewToggle enabled={enabled} />}
          {children}
        </div>
      )}
    </header>
  );
}
export function SearchInput({ value, onChange, placeholder = "Search" }) {
  return (
    <label className="search">
      <I n="search" />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
export function Table({ columns, rows, onRow, render, check = false }) {
  const [sort, setSort] = useState(null);
  const values = sort
    ? [...rows].sort(
        (a, b) =>
          String(a[sort.i] ?? "").localeCompare(
            String(b[sort.i] ?? ""),
            undefined,
            { numeric: true },
          ) * sort.dir,
      )
    : rows;
  return (
    <table className="ws-table">
      <thead>
        <tr>
          {check && <th />}
          {columns.map((s, i) => (
            <th key={i}>
              <button
                onClick={() =>
                  setSort({ i, dir: sort?.i === i ? -sort.dir : 1 })
                }
              >
                {s}
                {sort?.i === i ? (sort.dir === 1 ? " ↑" : " ↓") : ""}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {values.map((r, i) => (
          <tr key={r[0] + "-" + i} onClick={() => onRow?.(r)}>
            {check && (
              <td onClick={(e) => e.stopPropagation()}>
                <input type="checkbox" aria-label={"Select " + r[0]} />
              </td>
            )}
            {columns.map((_, j) => (
              <td key={j}>
                {j === (check ? 1 : 0) && onRow ? (
                  <button
                    className="ws-textlink"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRow(r);
                    }}
                  >
                    {render ? render(j, r) : r[j]}
                  </button>
                ) : render ? (
                  render(j, r)
                ) : (
                  r[j]
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
