import React, { useEffect, useRef, useState } from "react";
import { I } from "./Icons";
export function Close({ onClick }) {
  return (
    <button
      type="button"
      className="bare x"
      aria-label="Close"
      onClick={onClick}
    >
      <I n="close" size={18} />
    </button>
  );
}
export function Modal({ title, close, children, small }) {
  const box = useRef(null);
  useEffect(() => {
    const prior = document.activeElement;
    const el = box.current;
    const first =
      el.querySelector("input:not([type=checkbox]):not([type=file])") ||
      el.querySelector("select,button");
    first?.focus();
    function trap(e) {
      if (e.key !== "Tab") return;
      const all = [
        ...el.querySelectorAll(
          "button,input,select,textarea,[contenteditable=true]",
        ),
      ].filter((n) => !n.disabled);
      if (e.shiftKey && document.activeElement === all[0]) {
        e.preventDefault();
        all.at(-1)?.focus();
      } else if (!e.shiftKey && document.activeElement === all.at(-1)) {
        e.preventDefault();
        all[0]?.focus();
      }
    }
    el.addEventListener("keydown", trap);
    return () => {
      el.removeEventListener("keydown", trap);
      prior?.focus();
    };
  }, []);
  return (
    <div
      className="scrim"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section
        ref={box}
        className={"dialog " + (small ? "small" : "")}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header>
          <h2>{title}</h2>
          <Close onClick={close} />
        </header>
        {children}
      </section>
    </div>
  );
}
export function FeatureForm({ releases, initial, save, close }) {
  const [name, setName] = useState(initial.name || ""),
    [release, setRelease] = useState(initial.release),
    [type, setType] = useState("New"),
    [description, setDescription] = useState(initial.description || ""),
    [file, setFile] = useState(""),
    [more, setMore] = useState(false);
  return (
    <Modal title="Create feature" close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) {
            save(
              {
                name: name.trim(),
                release: +release,
                type,
                description,
                status: initial.status || 0,
                attachment: file,
              },
              more,
            );
            if (more) {
              setName("");
              setDescription("");
              setFile("");
            }
          }
        }}
      >
        <div className="formbody">
          <label>
            For release
            <select
              value={release}
              onChange={(e) => setRelease(e.target.value)}
            >
              {releases.map((r) => (
                <option value={r.id} key={r.id}>
                  DEMO-R-{r.id} {r.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>
              Name<b>*</b>
            </span>
            <span>
              <input
                required
                autoFocus
                placeholder="Enter feature name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {!name.trim() && <small>This field is required.</small>}
            </span>
          </label>
          <label>
            Type
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {["New", "Enhancement", "Bug", "Research"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <div className="formrow">
            <span>Description</span>
            <div>
              <div className="editbar" aria-hidden="true">
                {[
                  "paragraph",
                  "caret",
                  "align",
                  "list",
                  "smile",
                  "plus",
                  "ai",
                ].map((n) => (
                  <I key={n} n={n} />
                ))}
              </div>
              <textarea
                aria-label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <label className="file">
                <I n="attach" /> {file || "Attach files"}
                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files[0]?.name || "")}
                />
              </label>
            </div>
          </div>
        </div>
        <footer>
          <label className="another">
            <input
              type="checkbox"
              checked={more}
              onChange={(e) => setMore(e.target.checked)}
            />{" "}
            Add another
          </label>
          <button className="primary">Create feature</button>
        </footer>
      </form>
    </Modal>
  );
}
export function NameForm({ title, initial = {}, isRelease, save, close }) {
  const [name, setName] = useState(initial.name || ""),
    [date, setDate] = useState(initial.date || "");
  return (
    <Modal small title={title} close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) save(name.trim(), date);
        }}
      >
        <div className="simpleform">
          <label>
            Name
            <input
              autoFocus
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          {isRelease && !initial.parking && (
            <label>
              Release date
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
          )}
        </div>
        <footer>
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="primary">{title}</button>
        </footer>
      </form>
    </Modal>
  );
}
const tabs = [
  "Overview",
  "Requirements",
  "Comments",
  "To-dos",
  "Related",
  "Research",
];
const tourSteps = [
  [
    "Welcome to the new features board",
    "Plan epics, features, and requirements in one place, with new ways to organize, save, and share your board. Take a quick tour to see what is new.",
  ],
  [
    "Organize your board",
    "Use rows to group records by assigned user, epic, release, or workspace.",
  ],
  ["Choose your columns", "Group features by release or workflow status."],
  [
    "Customize your view",
    "Choose the information you want to see on each card.",
  ],
  ["Find features", "Use search and filters to find records on the board."],
  ["Save your view", "Save your filters and layout to return to them later."],
  [
    "Start planning",
    "Open a card to see its details or add a feature to a release.",
  ],
];
export function Tour({ step, next, close }) {
  return (
    <div className="tourlayer">
      <div className="tourwash" />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={tourSteps[step][0]}
        className="tour"
      >
        <Close onClick={close} />
        <h2>{tourSteps[step][0]}</h2>
        <p>{tourSteps[step][1]}</p>
        <footer>
          <span className="dots">
            {tourSteps.map((_, i) => (
              <i className={i === step ? "active" : ""} key={i} />
            ))}
          </span>
          <button
            className="primary"
            onClick={step === tourSteps.length - 1 ? close : next}
          >
            {step === tourSteps.length - 1 ? "Done" : "Next"}
          </button>
        </footer>
      </section>
    </div>
  );
}
