/* Lists kept in localStorage. Storage can be blocked, full or hold anything:
   then the list lives only until the page is closed. */

export function readStored(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]");
  } catch {
    return [];
  }
}

/** Nothing is kept for an empty list. */
export function writeStored(key: string, list: readonly unknown[]) {
  try {
    if (list.length) localStorage.setItem(key, JSON.stringify(list));
    else localStorage.removeItem(key);
  } catch {
    // Blocked or full.
  }
}

/** Calls `changed` when another tab changes the list. Returns the cleanup. */
export function onStoredChange(key: string, changed: () => void): () => void {
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) changed();
  }
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}
