import React, { useLayoutEffect, useSyncExternalStore } from "react";
import { I } from "../Icons";
import {
  currentRoute,
  needsReviewEnabled,
  supportsReviewFilter,
  setNeedsReview,
} from "../workspace/navigation";
import { useSpace } from "../workspace/state";
import { useIntake } from "./intake";

const events = ["popstate", "workspace-route", "record-navigation"];
function subscribe(listener) {
  for (const name of events) window.addEventListener(name, listener);
  return () => {
    for (const name of events) window.removeEventListener(name, listener);
  };
}
const readReviewFilter = () =>
  supportsReviewFilter(currentRoute()) && needsReviewEnabled();
export function useReviewFilter() {
  const enabled = useSyncExternalStore(subscribe, readReviewFilter);
  const { pendingByRecord } = useIntake();
  return { enabled, includes: (id) => !enabled || pendingByRecord.has(id) };
}

// Publish the actual grouped row order so the drawer can follow the active view.
export function ReviewOrder({ ids }) {
  const { reviewOrder, setReviewOrder } = useSpace();
  useLayoutEffect(() => {
    const order = [...new Set(ids.filter(Boolean))];
    if (
      order.length !== reviewOrder.length ||
      order.some((id, i) => id !== reviewOrder[i])
    ) {
      setReviewOrder(order);
    }
  }, [ids, reviewOrder, setReviewOrder]);
  useLayoutEffect(() => () => setReviewOrder([]), [setReviewOrder]);
  return null;
}

export function ReviewToggle({ enabled }) {
  return (
    <button
      type="button"
      className="review-filter"
      aria-pressed={enabled}
      title="Show records with pending proposals"
      onClick={() => setNeedsReview(!enabled)}
    >
      <I n={enabled ? "check" : "inbox"} size={13} /> Needs review
    </button>
  );
}
export function ReviewEmpty() {
  const { connection } = useIntake();
  return (
    <div className="plan-no-results review-empty">
      <strong role="status">
        {connection === "Checking"
          ? "Checking for pending proposals…"
          : connection === "Offline"
            ? "No matching proposals loaded. Local intake is offline."
            : "No records in this view need review."}
      </strong>
      <button onClick={() => setNeedsReview(false)}>Clear review filter</button>
    </div>
  );
}
