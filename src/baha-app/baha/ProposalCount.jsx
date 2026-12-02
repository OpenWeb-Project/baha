import React from "react";
import { I } from "../Icons";
import { drawerURL, showRecord } from "../workspace/navigation";
import { useIntake } from "./intake";

export function ProposalCount({ recordId, sequence }) {
  const { pendingByRecord } = useIntake();
  const count = pendingByRecord.get(recordId);
  if (!count) return null;
  const label = `Review ${count} pending proposal${count === 1 ? "" : "s"} for ${recordId}`;
  return (
    <a
      className="proposal-count"
      href={drawerURL(recordId, "proposals").href}
      aria-label={label}
      title={label}
      draggable={false}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        showRecord(recordId, false, sequence, "proposals");
      }}
    >
      <I n="inbox" size={12} />
      {count}
    </a>
  );
}
