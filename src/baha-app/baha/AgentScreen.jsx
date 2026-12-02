import { handleTabArrow } from "./tabNavigation";
import React, { useState } from "react";
import { I } from "../Icons";
import { useSpace } from "../workspace/state";
import { go } from "../workspace/navigation";
import { RouteLink, SourceIcon } from "./Navigation";
import { ProposalReview } from "./ProposalReview";
import { useIntake } from "./intake";
import { Button } from "@/components/ui/button";

const tabs = ["Needs review", "Applied", "Dismissed"];
const sourceNames = ["Slackish", "Tessera"];
function SourcePage({ source }) {
  const { connection, events, propose } = useIntake();
  const { notify } = useSpace();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const endpoint = location.origin + "/mcp";
  const received = events.filter((e) => !e.example && e.source === source);
  const config = JSON.stringify(
    { mcpServers: { baha: { url: endpoint } } },
    null,
    2,
  );
  async function sendTest() {
    setBusy(true);
    setError("");
    const args = {
      source,
      eventId: "connection-test-v1",
      location: "Connection test",
      title: source + " intake test",
      recordId: "DEMO-10",
      field: "description",
      evidence: "A test event was sent from the Baha connections screen.",
      value:
        "Alert riders before an approaching storm reaches their cycling route.",
    };
    try {
      propose(args);
      notify("Test proposal received");
      go("agent/inbox");
    } catch (e) {
      setError(e.message || "Could not send the test proposal.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="b-agent-page b-connection">
      <div className="b-page-title">
        <div className="b-title-icon">
          <SourceIcon source={source} />
        </div>
        <h1>{source}</h1>
        <p>
          {source === "Slackish"
            ? "Capture change requests from product conversations."
            : "Bring research and ticket updates into product planning."}
        </p>
      </div>
      <div className="b-connection-body">
        {connection === "Sample data" ? (
          <section>
            <h2>Sample proposals</h2>
            <p>
              Review the {source} example in the inbox. Staging saves decisions
              in this browser.
            </p>
            <Button className="primary" disabled={busy} onClick={sendTest}>
              {busy ? "Sending…" : "Send test proposal"}
            </Button>
            {error && <p role="alert">{error}</p>}
          </section>
        ) : (
          <>
            <section>
              <header>
                <h2>Local MCP intake</h2>
                <span
                  className={
                    "b-state " + (connection === "Listening" ? "online" : "")
                  }
                >
                  {connection}
                </span>
              </header>
              <p>
                Configure your local agent to forward {source} input with the{" "}
                <code>propose_change</code> tool. Review each proposal in the
                affected record’s drawer or the agent inbox.
              </p>
              <label>
                Endpoint
                <input
                  readOnly
                  value={endpoint}
                  onFocus={(e) => e.target.select()}
                />
              </label>
              <label>
                MCP client configuration<pre>{config}</pre>
              </label>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(config);
                    notify("Configuration copied");
                  } catch {
                    setError("Select and copy the configuration above.");
                  }
                }}
              >
                Copy configuration
              </button>
            </section>
            <section>
              <header>
                <h2>Test the connection</h2>
                <small>{received.length} received</small>
              </header>
              <p>
                Send one sample proposal through the local endpoint. Sending it
                again reuses the same event.
              </p>
              <button
                className="primary"
                disabled={busy || connection !== "Listening"}
                onClick={sendTest}
              >
                {busy ? "Sending…" : "Send test proposal"}{" "}
                <I n="arrow" size={11} />
              </button>
              {error && <p role="alert">{error}</p>}
            </section>
          </>
        )}
        <RouteLink to="agent/inbox">Open agent inbox →</RouteLink>
      </div>
    </main>
  );
}
function Inbox() {
  const { events, reviews, connection } = useIntake();
  const [tab, setTab] = useState(tabs[0]),
    [source, setSource] = useState("All sources"),
    [selected, select] = useState(null);
  const filtered = events.filter(
    (e) =>
      (source === "All sources" || e.source === source) &&
      (reviews[e.id]?.status || tabs[0]) === tab,
  );
  const event = filtered.find((e) => e.id === selected) || filtered[0];
  return (
    <main className="b-agent-page">
      <div className="b-page-title">
        <div className="b-title-icon">
          <I n="inbox" size={20} />
        </div>
        <h1>Agent inbox</h1>
        <p>Review proposed changes to your product workspace.</p>
      </div>
      <div className="b-inbox-filters">
        <div
          onKeyDown={handleTabArrow}
          className="b-tabs"
          aria-label="Review status"
        >
          {tabs.map((t) => (
            <button
              key={t}
              tabIndex={t === tab ? 0 : -1}
              aria-pressed={t === tab}
              onClick={() => setTab(t)}
            >
              {t}
              <small>
                {
                  events.filter((e) => (reviews[e.id]?.status || tabs[0]) === t)
                    .length
                }
              </small>
            </button>
          ))}
        </div>
        <select
          aria-label="Filter by source"
          value={source}
          onChange={(e) => setSource(e.target.value)}
        >
          {["All sources", ...sourceNames].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {connection === "Offline" && (
        <div className="b-offline" role="status">
          Local MCP intake is offline. Previously loaded proposals remain
          available.
        </div>
      )}
      {!event ? (
        <div className="b-queue-empty">
          <I n="inbox" size={28} />
          <h2>
            {tab === tabs[0]
              ? "Inbox clear"
              : "No " + tab.toLowerCase() + " proposals"}
          </h2>
          <p>
            {tab === tabs[0]
              ? "New proposals from your connected sources will appear here."
              : "Review a proposal to add it to this history."}
          </p>
        </div>
      ) : (
        <div className="b-inbox-split">
          <div className="b-queue">
            {filtered.map((e) => (
              <button
                key={e.id}
                aria-pressed={e.id === event.id}
                onClick={() => select(e.id)}
              >
                <small>
                  <SourceIcon source={e.source} />
                  {e.source}
                  <span>
                    {e.example
                      ? "Example"
                      : new Date(e.receivedAt).toLocaleDateString()}
                  </span>
                </small>
                <strong>{e.title}</strong>
                <code>{e.recordId}</code>
              </button>
            ))}
          </div>
          <ProposalReview event={event} />
        </div>
      )}
    </main>
  );
}
export function AgentScreen({ section }) {
  return section === "inbox" ? (
    <Inbox />
  ) : (
    <SourcePage
      key={section}
      source={section === "slackish" ? "Slackish" : "Tessera"}
    />
  );
}
