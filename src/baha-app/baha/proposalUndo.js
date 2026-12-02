// Revert only the edit made by this proposal, using the current record.
export function undoAppliedChange(record, proposalId) {
  const history = record.agentHistory || [];
  const index = history.findIndex((entry) => entry.id === proposalId);
  if (index < 0) return { record, keptNewerValue: true };

  const entry = history[index];
  const keptNewerValue =
    record[entry.field] !== entry.after ||
    history.slice(index + 1).some((later) => later.field === entry.field);
  const updated = {
    ...record,
    agentHistory: history.filter((item) => item.id !== proposalId),
  };
  if (!keptNewerValue) {
    updated[entry.field] = entry.before;
    if (entry.field === "description")
      updated.descriptionEdited = entry.previousDescriptionEdited;
  }
  return { record: updated, keptNewerValue };
}
