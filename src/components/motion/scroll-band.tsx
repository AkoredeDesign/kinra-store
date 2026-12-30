"use client";

import { useEffect, useRef } from "react";
import { motionLimits } from "@/lib/motion";
import { scrollLinked } from "@/lib/scroll-scene";
import styles from "./scroll-band.module.css";

/**
 * A black band across the page with a row of large words that slides from right to left only while the page
 * scrolls. Every word is on screen at some point, whatever the width.
 */
export function ScrollBand({ words }: { words: string[] }) {
  const band = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const outer = band.current;
    const inner = row.current;
    if (!outer || !inner) return;
    // Positive when the words are narrower than the band.
    const spare = () => outer.clientWidth - inner.scrollWidth;
    return scrollLinked(outer, inner, "x", () => Math.max(0, spare()), () => Math.min(0, spare()), { lag: motionLimits.scrubSeconds });
  }, []);

  return (
    <div ref={band} className={styles.band} data-surface="dark">
      <ul ref={row} className={`display-1 ${styles.words}`}>
        {words.map((word) => (
          <li key={word}>{word}</li>
        ))}
      </ul>
    </div>
  );
}
