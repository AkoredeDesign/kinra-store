"use client";

import { useState } from "react";
import { describeLine, lineKey, MAX_QTY, type BagLine, type DescribedLine } from "@/lib/bag";
import { totals, type Totals } from "@/lib/bag-math";
import { prefersReducedMotion } from "@/lib/in-view";
import { ms } from "@/lib/motion";
import { useBag } from "./bag-provider";

export interface ShownLine extends DescribedLine {
  key: string;
  /** Already out of the bag, and closing up. */
  leaving: boolean;
}

export interface BagLinesState {
  shown: ShownLine[];
  sums: Totals;
  /** For a live region. */
  message: string;
  clearMessage: () => void;
  changeQty: (item: DescribedLine, qty: number) => void;
  removeLine: (item: DescribedLine) => void;
}

/**
 * The lines of the bag, for the drawer and /cart. A removed line leaves the bag
 * at once and stays on screen only for as long as it takes to close up.
 */
export function useBagLines(): BagLinesState {
  const { lines, catalogue, setQty, remove } = useBag();
  const [leaving, setLeaving] = useState<{ line: BagLine; at: number }[]>([]);
  const [message, setMessage] = useState("");

  const shown = lines.map((line) => ({ ...describeLine(line, catalogue), key: lineKey(line), leaving: false }));
  for (const { line, at } of leaving) {
    const key = lineKey(line);
    // Added again in the meantime.
    if (shown.some((other) => other.key === key)) continue;
    shown.splice(at, 0, { ...describeLine(line, catalogue), key, leaving: true });
  }

  return {
    shown,
    // The sums of the last line stay with it until the empty bag takes its place.
    sums: totals((lines.length ? shown.filter((item) => !item.leaving) : shown).map(({ line, price }) => ({ price, qty: line.qty }))),
    message,
    clearMessage: () => setMessage(""),
    changeQty({ line, name }, qty) {
      if (qty < 1 || qty > MAX_QTY) return;
      setQty(line, qty);
      setMessage(`${name}: quantity ${qty}.`);
    },
    removeLine({ line, name }) {
      const key = lineKey(line);
      if (!prefersReducedMotion()) {
        setLeaving((before) => [...before, { line, at: shown.findIndex((item) => item.key === key) }]);
        window.setTimeout(() => setLeaving((now) => now.filter((item) => item.line !== line)), ms("--motion-duration-ui"));
      }
      remove(line);
      setMessage(`${name} removed.`);
    },
  };
}
