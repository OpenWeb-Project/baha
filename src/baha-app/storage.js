// Browser-first persistence. No database or credentials are needed.
export const STORAGE_KEY = "baha-demo-workspace-v1";
const store = { mode: "demo", values: new Map(), storage: null };

export function configureStorage({ storage = null } = {}) {
  store.storage = storage;
  let values = {};
  try {
    const parsed = JSON.parse(storage?.getItem(STORAGE_KEY) || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) values = parsed;
  } catch {
    // Corrupt or unavailable browser storage falls back to fresh in-memory data.
  }
  store.values = new Map(Object.entries(values));
}

export const isDemo = () => store.mode === "demo";

export function readValue(key, initial) {
  return store.values.has(key) ? store.values.get(key) ?? initial : initial;
}

export function writeValue(key, value) {
  store.values.set(key, value);
  try {
    store.storage?.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(store.values)));
  } catch {
    // Keep the session interactive when storage is blocked or full.
  }
}

export function resetDemoData() {
  store.values.clear();
  try {
    store.storage?.removeItem(STORAGE_KEY);
  } catch {
    // The in-memory workspace can still be reset.
  }
}
