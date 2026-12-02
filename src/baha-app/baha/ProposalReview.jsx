import React, {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { I } from "../Icons";
import { useSpace } from "../workspace/state";
import { RouteLink, SourceIcon } from "./Navigation";
import { useReviewFilter } from "./ReviewFilter";
import { nextPendingProposal } from "./reviewQueue";
import {
  rememberDrawerDecision,
  returnToProposal,
  stepDrawer,
  takeReopenedProposal,
} from "../workspace/navigation";
import { useIntake } from "./intake";
import { undoAppliedChange } from "./proposalUndo";

const fieldName = { description: "Description", name: "Name" };

function ReviewShortcutButton({ shortcut, children, ...props }) {
  return (
    <button type="button" aria-keyshortcuts={shortcut} {...props}>
      {children} <kbd aria-hidden="true">{shortcut}</kbd>
    </button>
  );
}

export function ProposalReview({
  event,
  inDrawer = false,
  onDecision,
  onSkip,
  undoButton,
  children,
}) {
  const { reviews, decide } = useIntake();
  const { find, put, open, notify } = useSpace();
  const record = find(event.recordId);
  const reviewed = reviews[event.id];
  const before = reviewed ? reviewed.before : record?.[event.field] || "";
  function decision(status, reviewNext = false) {
    if (reviewed) return;
    if (status === "Applied") {
      if (!record) return;
      const entry = {
        id: event.id,
        source: event.source,
        eventId: event.eventId,
        location: event.location,
        evidence: event.evidence,
        field: event.field,
        before,
        after: event.value,
        ...(event.field === "description"
          ? { previousDescriptionEdited: record.descriptionEdited }
          : {}),
        at: new Date().toISOString(),
      };
      put({
        ...record,
        [event.field]: event.value,
        agentHistory: [
          ...(record.agentHistory || []).filter((item) => item.id !== entry.id),
          entry,
        ],
        ...(event.field === "description" ? { descriptionEdited: true } : {}),
      });
    }
    const at = decide(event.id, status, before);
    if (inDrawer) rememberDrawerDecision(event.id, at);
    if (onDecision) onDecision(reviewNext);
    else if (!inDrawer)
      notify(
        status === "Applied"
          ? "Change applied to " + record.id
          : "Proposal dismissed",
      );
  }
  return (
    <article className="b-inspector">
      <div className="b-evidence-source">
        <SourceIcon source={event.source} />
        {inDrawer ? (
          <strong>{event.source}</strong>
        ) : (
          <RouteLink to={"agent/" + event.source.toLowerCase()}>
            {event.source}
          </RouteLink>
        )}
        <span>/</span>
        {event.location}
        {event.example && <small>Example</small>}
      </div>
      <h2 tabIndex={inDrawer ? -1 : undefined}>{event.title}</h2>
      <blockquote>{event.evidence}</blockquote>
      {event.eventId && (
        <small className="b-source-event">Source event · {event.eventId}</small>
      )}
      {!inDrawer && (
        <div className="b-target">
          <small>Affected record</small>
          <button disabled={!record} onClick={() => record && open(record)}>
            <code>{event.recordId}</code>
            {record?.name || "Record unavailable"}
            <I n="arrow" size={11} />
          </button>
        </div>
      )}
      <h3>{fieldName[event.field]} change</h3>
      <div className="b-diff">
        <div>
          <small>Before</small>
          <p>{before || "Empty"}</p>
        </div>
        <div>
          <small>Proposed</small>
          <p>{event.value}</p>
        </div>
      </div>
      {reviewed ? (
        <>
          <div className="b-reviewed" role={inDrawer ? "status" : undefined}>
            <I n="clock" />
            {reviewed.status} · {new Date(reviewed.at).toLocaleString()}
            {undoButton}
          </div>
          {children}
        </>
      ) : (
        <div
          className={onDecision ? "b-decision b-queue-decisions" : "b-decision"}
        >
          {onDecision && (
            <>
              <ReviewShortcutButton
                shortcut="A"
                className="primary"
                disabled={!record}
                onClick={() => decision("Applied", true)}
              >
                Apply and review next
              </ReviewShortcutButton>
              <ReviewShortcutButton
                shortcut="D"
                onClick={() => decision("Dismissed", true)}
              >
                Dismiss and review next
              </ReviewShortcutButton>
            </>
          )}
          <button
            className={onDecision ? undefined : "primary"}
            disabled={!record}
            onClick={() => decision("Applied")}
          >
            <I n="check" size={13} /> Apply change
          </button>
          <button onClick={() => decision("Dismissed")}>Dismiss</button>
          {onDecision && (
            <ReviewShortcutButton
              shortcut="S"
              disabled={!onSkip}
              title={
                onSkip
                  ? "Leave this proposal pending and review the next one"
                  : "This is the only pending proposal in this view"
              }
              onClick={onSkip}
            >
              Skip
            </ReviewShortcutButton>
          )}
        </div>
      )}
    </article>
  );
}

export function RecordProposals({ events }) {
  const {
    events: allEvents,
    reviews,
    reopen,
    connection,
    refresh,
  } = useIntake();
  const { reviewOrder, find, put } = useSpace();
  const { enabled } = useReviewFilter();
  const [decisionOrder, setDecisionOrder] = useState([]);
  const [continueFrom, setContinueFrom] = useState(null);
  const [undoNotice, setUndoNotice] = useState(null);
  const completion = useRef(null);
  const panel = useRef(null);
  const pending = events.filter((event) => !reviews[event.id]);
  const reviewed = events.filter((event) => reviews[event.id]);
  const firstId =
    connection === "Checking" ? undefined : (pending[0]?.id ?? reviewed[0]?.id);
  const [selectedId, select] = useState(
    () => history.state?.reopenedProposal?.id ?? firstId,
  );
  const selected = events.find((event) => event.id === selectedId);
  const selectedReview = selected && reviews[selected.id];
  useLayoutEffect(() => {
    const drawer = panel.current.closest(".rec-drawer");
    if (
      drawer &&
      !drawer.contains(document.activeElement) &&
      !document.querySelector('[aria-modal="true"]')
    ) {
      panel.current.focus({ preventScroll: true });
    }
  }, []);
  useLayoutEffect(() => {
    // An individual decision removes its focused button. Keep Undo reachable
    // by shortcut without requiring another click into the drawer.
    if (selectedReview && document.activeElement === document.body) {
      panel.current
        .querySelector(".b-reviewed button[aria-keyshortcuts]")
        ?.focus({ preventScroll: true });
    }
  }, [selectedReview]);
  useEffect(() => {
    const restored = takeReopenedProposal(events);
    if (restored) {
      select(restored.id);
      setUndoNotice(restored);
      requestAnimationFrame(() =>
        document.querySelector(".b-record-proposals h2[tabindex]")?.focus(),
      );
    } else if (!selected && firstId) select(firstId);
  }, [events, selected, firstId]);

  const lastDecision = history.state?.drawerDecision;
  const lastReview = lastDecision && reviews[lastDecision.id];
  const undoEvent =
    lastReview &&
    lastReview.at === lastDecision.at &&
    allEvents.find((event) => event.id === lastDecision.id);
  function undoDecision() {
    if (!undoEvent) return;
    const record = find(undoEvent.recordId);
    if (!record) return;
    let keptNewerValue = false;
    if (lastReview.status === "Applied") {
      const rollback = undoAppliedChange(record, undoEvent.id);
      if (rollback.record !== record) put(rollback.record);
      keptNewerValue = rollback.keptNewerValue;
    }
    setContinueFrom(null);
    reopen(undoEvent.id, lastDecision.at);
    returnToProposal(undoEvent, keptNewerValue);
  }
  const undoButton = undoEvent && (
    <ReviewShortcutButton
      shortcut="U"
      onClick={undoDecision}
      disabled={!find(undoEvent.recordId)}
      title={"Undo " + undoEvent.title}
    >
      Undo
    </ReviewShortcutButton>
  );

  const canAdvance = enabled && selected && reviews[selected.id];
  const next =
    enabled &&
    nextPendingProposal(
      selected,
      allEvents,
      reviews,
      reviewOrder,
      decisionOrder,
    );
  function advance() {
    if (!next) {
      completion.current?.focus();
      return;
    }
    if (next.recordId === selected.recordId) select(next.id);
    else stepDrawer(next.recordId, reviewOrder, "proposals");
    requestAnimationFrame(() =>
      document.querySelector(".b-record-proposals h2[tabindex]")?.focus(),
    );
  }
  const finishDecision = useEffectEvent((id) => {
    if (canAdvance && selected.id === id) advance();
    setContinueFrom(null);
  });
  useEffect(() => {
    if (!continueFrom) return;
    // Applying a rename can change the search results. Use the order published
    // by the view after it has rendered the decision.
    const frame = requestAnimationFrame(() => finishDecision(continueFrom));
    return () => cancelAnimationFrame(frame);
  }, [continueFrom]);

  function onDecision(reviewNext) {
    setDecisionOrder(reviewOrder);
    if (reviewNext) setContinueFrom(selected.id);
  }
  return (
    <section
      ref={panel}
      tabIndex={-1}
      className="b-record-proposals"
      aria-label="Record proposals"
    >
      {undoEvent && selected?.id !== undoEvent.id && (
        <div className="b-proposal-undo">
          <div>
            <small>
              {lastReview.status} · {undoEvent.recordId}
            </small>
            <span>{undoEvent.title}</span>
          </div>
          {undoButton}
        </div>
      )}
      {!undoEvent &&
        undoNotice &&
        selected?.id === undoNotice.id &&
        !reviews[selected.id] && (
          <p className="b-undo-notice" role="status">
            {undoNotice.keptNewerValue
              ? "Proposal reopened. The record keeps its newer value."
              : "Proposal restored to Needs review."}
          </p>
        )}
      {connection === "Offline" && (
        <div className="b-offline" role="status">
          Local intake is offline.{" "}
          <button onClick={() => refresh()}>Retry</button>
        </div>
      )}
      {events.length > 1 && (
        <label className="b-proposal-picker">
          Choose proposal
          <select
            value={selectedId || ""}
            onChange={(e) => select(e.target.value)}
          >
            {[
              ["Needs review", pending],
              ["Reviewed", reviewed],
            ].map(
              ([label, items]) =>
                items.length > 0 && (
                  <optgroup key={label} label={label}>
                    {items.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.source} · {event.title}
                        {reviews[event.id] && " · " + reviews[event.id].status}
                      </option>
                    ))}
                  </optgroup>
                ),
            )}
          </select>
        </label>
      )}
      {selected ? (
        <ProposalReview
          event={selected}
          inDrawer
          undoButton={undoEvent?.id === selected.id ? undoButton : undefined}
          onDecision={enabled ? onDecision : undefined}
          onSkip={next ? advance : undefined}
        >
          {canAdvance &&
            (next ? (
              <div className="b-review-next">
                <button className="primary" onClick={advance}>
                  Review next <I n="arrow" size={12} />
                </button>
                <small>
                  {next.recordId} · {next.title}
                </small>
              </div>
            ) : (
              <p
                ref={completion}
                className="b-review-complete"
                role="status"
                tabIndex={-1}
              >
                {connection === "Offline"
                  ? "No more pending proposals loaded for this view."
                  : "No more pending proposals in this view."}
              </p>
            ))}
        </ProposalReview>
      ) : (
        !firstId && (
          <div className="b-queue-empty" role="status">
            <I n="inbox" size={24} />
            <h2>
              {connection === "Checking"
                ? "Checking local intake…"
                : connection === "Offline"
                  ? "No proposals loaded"
                  : "No proposals for this record"}
            </h2>
            {connection === "Listening" && (
              <p>
                Slackish and Tessera changes for this record will appear here.
              </p>
            )}
          </div>
        )
      )}
    </section>
  );
}
