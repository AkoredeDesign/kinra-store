"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

interface Bag {
  isOpen: boolean;
  /** Number of items. Always 0 until Phase 4 adds the contents. */
  count: number;
  open: () => void;
  close: () => void;
}

const BagContext = createContext<Bag | null>(null);

export function BagProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const bag = useMemo<Bag>(() => ({ isOpen, count: 0, open: () => setIsOpen(true), close: () => setIsOpen(false) }), [isOpen]);
  return <BagContext value={bag}>{children}</BagContext>;
}

export function useBag(): Bag {
  const bag = useContext(BagContext);
  if (!bag) throw new Error("useBag needs a BagProvider above it.");
  return bag;
}
