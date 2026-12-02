// The decision can remove its record from the view before the user advances.
export function nextPendingProposal(
  selected,
  events,
  reviews,
  order,
  lastOrder,
) {
  if (!selected) return;
  const pending = events.filter(
    (event) => event.id !== selected.id && !reviews[event.id],
  );
  const index = order.indexOf(selected.recordId);
  if (index !== -1) {
    const sameRecord = events.filter(
      (event) => event.recordId === selected.recordId,
    );
    const after = sameRecord.findIndex((event) => event.id === selected.id) + 1;
    // After a decision, finish this record first. Skipping a pending proposal
    // moves forward through the entire view before wrapping to earlier items.
    const candidates = reviews[selected.id]
      ? [...sameRecord.slice(after), ...sameRecord.slice(0, after)]
      : sameRecord.slice(after);
    const next = candidates.find((event) => !reviews[event.id]);
    if (next) return next;
  }

  let start = index + 1;
  if (index === -1) {
    const previous = lastOrder.indexOf(selected.recordId);
    const successor = lastOrder
      .slice(previous + 1)
      .find((id) => order.includes(id));
    start = successor === undefined ? 0 : order.indexOf(successor);
  }
  const firstByRecord = new Map();
  for (const event of pending) {
    if (!firstByRecord.has(event.recordId))
      firstByRecord.set(event.recordId, event);
  }
  for (const id of [...order.slice(start), ...order.slice(0, start)]) {
    if (firstByRecord.has(id)) return firstByRecord.get(id);
  }
}
