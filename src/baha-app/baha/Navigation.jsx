import React, { useEffect, useState } from "react";
import { I } from "../Icons";
import {
  groups,
  routes,
  go,
  slug,
  workspaceURL,
} from "../workspace/navigation";
import { useSpace } from "../workspace/state";
const workspaceLabel = globalThis.__bahaWorkspaceName || "Fredwin Cycling";
import { Modal } from "../Panels";
import { useIntake } from "./intake";

export function RouteLink({ to, children, onFollow, ...props }) {
  return (
    <a
      href={workspaceURL(to)}
      {...props}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        go(to);
        onFollow?.();
      }}
    >
      {children}
    </a>
  );
}

export function SourceIcon({ source }) {
  return (
    <span className={"source-icon " + source.toLowerCase()} aria-hidden="true">
      <I n={source === "Slackish" ? "hash" : "layers"} size={14} />
    </span>
  );
}

export function WorkspaceNav({ route, onTour }) {
  const { list, open } = useSpace();
  const { pending } = useIntake();
  const current = routes.find((item) => item.key === route);
  const [mobile, setMobile] = useState(false);
  const [expanded, setExpanded] = useState(current?.group);
  const [search, setSearch] = useState(false);
  const [term, setTerm] = useState("");
  useEffect(() => {
    setExpanded(current?.group);
    setMobile(false);
    setSearch(false);
  }, [current]);
  useEffect(() => {
    function shortcuts(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setTerm("");
        setSearch((s) => !s);
      }
      if (e.key === "Escape") {
        setMobile(false);
        setSearch(false);
      }
    }
    window.addEventListener("keydown", shortcuts);
    return () => window.removeEventListener("keydown", shortcuts);
  }, []);
  const navigate = () => {
    setSearch(false);
    setMobile(false);
  };
  const pageLink = (key, label, icon, extra) => (
    <RouteLink
      to={key}
      onFollow={navigate}
      className="b-nav-link"
      aria-current={key === route ? "page" : undefined}
    >
      {icon && <I n={icon} size={15} />}
      <span>{label}</span>
      {extra}
    </RouteLink>
  );
  const searchPages = routes
    .filter((r) =>
      (r.group + " " + r.label).toLowerCase().includes(term.toLowerCase()),
    )
    .slice(0, 8);
  const hits =
    term.trim() &&
    ["Feature", "Idea", "Release", "Goal", "Initiative"]
      .flatMap(list)
      .filter((r) =>
        (r.id + " " + r.name).toLowerCase().includes(term.trim().toLowerCase()),
      )
      .slice(0, 30);
  return (
    <>
      {mobile && (
        <button
          aria-label="Close navigation"
          className="b-nav-scrim"
          onClick={() => setMobile(false)}
        />
      )}
      <nav
        className={"b-sidebar" + (mobile ? " is-open" : "")}
        aria-label="Workspace navigation"
      >
        <div className="b-brand-lockup">
          <RouteLink className="b-brand" to="features/board" onFollow={navigate} aria-label="Baha home">
            <img src="/assets/brand/baha-logo-primary.svg" alt="Baha" width="120" height="39" />
          </RouteLink>
          <span className="b-brand-endorsement">An OpenWeb project</span>
        </div>
        <RouteLink
          className="b-workspace"
          to="strategy/overview"
          onFollow={navigate}
        >
          <span className="b-workspace-mark">{workspaceLabel[0]?.toUpperCase()}</span>{workspaceLabel}
          <I n="down" size={10} />
        </RouteLink>
        <button
          className="b-search"
          onClick={() => {
            setTerm("");
            setSearch(true);
          }}
        >
          <I n="search" />
          Search workspace<kbd>⌘ K</kbd>
        </button>
        {pageLink(
          "agent/inbox",
          "Agent inbox",
          "inbox",
          pending > 0 && <b className="b-count">{pending}</b>,
        )}
        {pageLink("personal/my-work", "My work", "user")}
        {pageLink("personal/ai-assistant", "Assistant", "ai")}
        <div className="b-nav-scroll">
          <h2>Workspace</h2>
          {[
            "Strategy",
            "Roadmaps",
            "Releases",
            "Features",
            "Ideas",
            "Knowledge",
          ].map((name) => {
            const g = groups.find((x) => x.name === name),
              active = current?.group === name;
            return (
              <div className="b-nav-family" key={name}>
                <div className={"b-family-head" + (active ? " selected" : "")}>
                  <RouteLink to={slug(name) + "/" + g.home} onFollow={navigate}>
                    <I n={g.icon} size={14} />
                    {name}
                  </RouteLink>
                  <button
                    aria-label={
                      (expanded === name ? "Collapse " : "Expand ") + name
                    }
                    aria-expanded={expanded === name}
                    onClick={() => setExpanded(expanded === name ? null : name)}
                  >
                    <I n="down" size={9} />
                  </button>
                </div>
                {expanded === name && (
                  <div className="b-subnav">
                    {routes
                      .filter((r) => r.group === name)
                      .map((r) => (
                        <RouteLink
                          to={r.key}
                          key={r.key}
                          aria-current={r.key === route ? "page" : undefined}
                          onFollow={navigate}
                        >
                          {r.label}
                        </RouteLink>
                      ))}
                  </div>
                )}
              </div>
            );
          })}
          <h2>Connections</h2>
          {["Slackish", "Tessera"].map((source) => (
            <RouteLink
              key={source}
              className="b-nav-link"
              to={"agent/" + source.toLowerCase()}
              onFollow={navigate}
              aria-current={
                route === "agent/" + source.toLowerCase() ? "page" : undefined
              }
            >
              <SourceIcon source={source} />
              {source}
            </RouteLink>
          ))}
        </div>
        <p className="b-brand-tagline">Product planning.<br />On your terms.</p>
        <div className="b-sidebar-foot">
          <RouteLink to="personal/my-work" onFollow={navigate}>
            <span className="b-avatar">{(globalThis.__bahaUserName || "Workspace Member").split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("")}</span>
            <span>
              {globalThis.__bahaUserName || "Workspace Member"}<small>Product workspace</small>
            </span>
          </RouteLink>
          <button
            onClick={onTour}
            title="Features board tour"
            aria-label="Features board tour"
          >
            <I n="help" />
          </button>
        </div>
      </nav>
      <header className="b-topbar">
        <button
          className="b-mobile-trigger"
          aria-label="Open navigation"
          onClick={() => setMobile(true)}
        >
          <I n="list" />
        </button>
        <I
          n={groups.find((g) => g.name === current?.group)?.icon || "inbox"}
          size={14}
        />
        <RouteLink to="strategy/overview">Fredwin Cycling</RouteLink>
        <span>/</span>
        <strong>
          {current?.group === "Agent" ? current.label : current?.group}
        </strong>
        <div className="spacer" />
        <RouteLink to="agent/inbox" className="b-intake-link">
          <span className="b-live-dot" />
          {pending ? pending + " to review" : "Agent inbox"}
        </RouteLink>
        <button
          className="b-top-search"
          aria-label="Account search"
          onClick={() => {
            setTerm("");
            setSearch(true);
          }}
        >
          <I n="search" />
        </button>
      </header>
      {search && (
        <Modal small title="Search workspace" close={() => setSearch(false)}>
          <div className="ws-searchmodal">
            <input
              type="search"
              autoFocus
              placeholder="Search pages, records, or IDs…"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
            <div>
              {searchPages.map((r) => (
                <RouteLink to={r.key} key={r.key} onFollow={navigate}>
                  {r.group} / {r.label}
                </RouteLink>
              ))}
              {hits &&
                hits.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      navigate();
                      open(r);
                    }}
                  >
                    <small>{r.id}</small>　{r.name}
                  </button>
                ))}
              {!searchPages.length && !hits.length && (
                <p>No matching pages or records.</p>
              )}
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
