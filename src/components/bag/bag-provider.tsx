"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import {
  BAG_STORAGE_KEY,
  bagReducer,
  canAdd,
  emptyBag,
  type AddResult,
  type BagAction,
  type BagCatalogue,
  type BagItem,
  type BagLine,
  type BagState,
} from "@/lib/bag";

interface Bag {
  isOpen: boolean;
  /** Number of items, counting quantities. 0 until the stored bag has been read. */
  count: number;
  lines: BagLine[];
  catalogue: BagCatalogue;
  open: () => void;
  close: () => void;
  /** Adds one. Does nothing, and says why, for a sold-out size or a full line. */
  add: (item: BagItem) => AddResult;
  setQty: (item: BagItem, qty: number) => void;
  remove: (item: BagItem) => void;
}

const BagContext = createContext<Bag | null>(null);

/** Storage can be blocked or hold anything: then the bag starts empty. */
function readStored(): unknown {
  try {
    return JSON.parse(localStorage.getItem(BAG_STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function BagProvider({ catalogue, children }: { catalogue: BagCatalogue; children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [{ lines, loaded }, dispatch] = useReducer((state: BagState, action: BagAction) => bagReducer(state, action, catalogue), emptyBag);

  // After mount, so that the first render matches the server's. Again when another tab changes the bag.
  useEffect(() => {
    const load = () => dispatch({ type: "load", stored: readStored() });
    load();
    function onStorage(event: StorageEvent) {
      if (event.key === BAG_STORAGE_KEY || event.key === null) load();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      if (lines.length) localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(lines));
      else localStorage.removeItem(BAG_STORAGE_KEY);
    } catch {
      // Blocked or full: the bag still works until the page is closed.
    }
  }, [lines, loaded]);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const bag = useMemo<Bag>(
    () => ({
      isOpen,
      count: lines.reduce((sum, line) => sum + line.qty, 0),
      lines,
      catalogue,
      open,
      close,
      add(item) {
        const result = canAdd(lines, item, catalogue);
        if (result === "added") dispatch({ type: "add", item });
        return result;
      },
      setQty: (item, qty) => dispatch({ type: "setQty", item, qty }),
      remove: (item) => dispatch({ type: "remove", item }),
    }),
    [isOpen, lines, catalogue, open, close],
  );
  return <BagContext value={bag}>{children}</BagContext>;
}

export function useBag(): Bag {
  const bag = useContext(BagContext);
  if (!bag) throw new Error("useBag needs a BagProvider above it.");
  return bag;
}
