import React, {
  createContext,
  useContext,
  useCallback,
} from "react";
import { useLocal } from "../workspace/context";

const examples = [
  {
    id: "example-weather",
    source: "Slackish",
    location: "#product-feedback",
    title: "Clarify weather alert timing",
    recordId: "DEMO-10",
    field: "description",
    value:
      "Notify riders of approaching storms before they reach the planned route.",
    evidence:
      "Riders want the notification before a storm reaches their route.",
    example: true,
  },
  {
    id: "example-routes",
    source: "Tessera",
    location: "Cycling / Research",
    title: "Rename the route safety feature",
    recordId: "DEMO-11",
    field: "name",
    value: "Find a safer cycling route",
    evidence:
      "In our route-planning study, riders described this as finding a safer route.",
    example: true,
  },
];
const Intake = createContext(null);
export const useIntake = () => useContext(Intake);
export function IntakeProvider({ children }) {
  const [incoming, setIncoming] = useLocal("baha-intake-events", []);
  const connection = "Sample data";
  const [reviews, setReviews] = useLocal("baha-intake-decisions", {});
  const refresh = useCallback(async () => {}, []);
  const propose = useCallback((proposal) => {
    const id = "local-" + proposal.source.toLowerCase() + "-" + proposal.eventId;
    setIncoming((all) => [
      ...all.filter((event) => event.id !== id),
      { ...proposal, id, receivedAt: new Date().toISOString() },
    ]);
    return id;
  }, [setIncoming]);
  const events = [...incoming, ...examples];
  const pendingByRecord = new Map();
  let pending = 0;
  for (const event of events) {
    if (reviews[event.id]) continue;
    pending++;
    pendingByRecord.set(
      event.recordId,
      (pendingByRecord.get(event.recordId) || 0) + 1,
    );
  }
  const decide = (id, status, before) => {
    const at = new Date().toISOString();
    setReviews((all) => ({
      ...all,
      [id]: { status, before, at },
    }));
    return at;
  };
  function reopen(id, at) {
    setReviews((all) => {
      if (all[id]?.at !== at) return all;
      const remaining = { ...all };
      delete remaining[id];
      return remaining;
    });
  }
  return (
    <Intake.Provider
      value={{
        events,
        connection,
        refresh,
        propose,
        reviews,
        decide,
        reopen,
        pending,
        pendingByRecord,
      }}
    >
      {children}
    </Intake.Provider>
  );
}
