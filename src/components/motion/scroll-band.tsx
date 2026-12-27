"use client";

import { useEffect, useRef } from "react";
import { scrollLinked } from "@/lib/scroll-scene";
import styles from "./scroll-band.module.css";

/**
 * A row of large words that slides from right to left only while the page
 * scrolls. Every word is on screen at some point, whatever the width.
 */
export function ScrollBand({ words, className }: { words: string[]; className?: string }) {
  const band = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const outer = band.current;
    const inner = row.current;
    if (!outer || !inner) return;
    // Positive when the words are narrower than the band.
    const spare = () => outer.clientWidth - inner.scrollWidth;
    return scrollLinked(outer, inner, "x", () => Math.max(0, spare()), () => Math.min(0, spare()));
  }, []);

  return (
    <div ref={band} className={[styles.band, className].filter(Boolean).join(" ")}>
      <ul ref={row} className={`display-1 ${styles.words}`}>
        {words.map((word) => (
          <li key={word}>{word}</li>
        ))}
      </ul>
    </div>
  );
}
