import { beforeEach, describe, expect, it } from "vitest";
import { configureStorage, isDemo, readValue, resetDemoData, STORAGE_KEY, writeValue } from "./storage.js";

describe("Browser-first demo storage", () => {
  beforeEach(() => {
    localStorage.clear();
    configureStorage({ storage: localStorage });
  });
  it("starts with demo records without credentials", () => {
    expect(isDemo()).toBe(true);
    expect(readValue("local:features", [{ id: 10, name: "Weather alerts" }])).toEqual([{ id: 10, name: "Weather alerts" }]);
  });
  it("persists create, update, and delete across reinitialization", () => {
    writeValue("local:features", [{ id: 34, name: "New feature" }]);
    configureStorage({ storage: localStorage });
    expect(readValue("local:features", [])).toEqual([{ id: 34, name: "New feature" }]);
    writeValue("local:features", [{ id: 34, name: "Edited feature" }]);
    configureStorage({ storage: localStorage });
    expect(readValue("local:features", [])).toEqual([{ id: 34, name: "Edited feature" }]);
    writeValue("local:features", []);
    configureStorage({ storage: localStorage });
    expect(readValue("local:features", [{ id: 10 }])).toEqual([]);
  });
  it("persists documents, settings, and proposal decisions", () => {
    writeValue("ws:documents", { text: "My document" });
    writeValue("ws:settings", { compact: true });
    writeValue("ws:baha-intake-decisions", { "example-weather": { status: "Applied" } });
    configureStorage({ storage: localStorage });
    expect(readValue("ws:documents", null)).toEqual({ text: "My document" });
    expect(readValue("ws:settings", null)).toEqual({ compact: true });
    expect(readValue("ws:baha-intake-decisions", null)).toEqual({ "example-weather": { status: "Applied" } });
  });
  it("resets only the demo workspace and restores defaults", () => {
    localStorage.setItem("unrelated-app", "keep");
    writeValue("local:features", []);
    resetDemoData();
    configureStorage({ storage: localStorage });
    expect(readValue("local:features", [{ id: 10 }])).toEqual([{ id: 10 }]);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem("unrelated-app")).toBe("keep");
  });
  it("works in memory when storage is unavailable", () => {
    configureStorage();
    writeValue("ws:ideas", [{ name: "Local idea" }]);
    expect(readValue("ws:ideas", [])).toEqual([{ name: "Local idea" }]);
  });
  it("recovers from malformed browser data", () => {
    localStorage.setItem(STORAGE_KEY, "not-json");
    configureStorage({ storage: localStorage });
    expect(readValue("ws:ideas", [])).toEqual([]);
    writeValue("ws:ideas", [{ name: "Recovered" }]);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")["ws:ideas"]).toEqual([{ name: "Recovered" }]);
  });
});