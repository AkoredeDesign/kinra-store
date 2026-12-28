"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./gallery.module.css";

export function GalleryTrack({ label, count, children }: { label: string; count: number; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(1);
  // A stop for the keyboard only while there is something to scroll.
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const track = ref.current;
    if (!track) return;
    const observer = new ResizeObserver(() => setScrolls(track.scrollWidth > track.clientWidth + 1));
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  function onScroll() {
    const track = ref.current;
    const [first, second] = track?.children ?? [];
    if (!track || !(first instanceof HTMLElement) || !(second instanceof HTMLElement)) return;
    const step = second.offsetLeft - first.offsetLeft;
    if (step > 0) setCurrent(Math.min(count, Math.max(1, Math.round(track.scrollLeft / step) + 1)));
  }

  return (
    <div className={styles.gallery}>
      <ul ref={ref} className={styles.track} aria-label={label} tabIndex={scrolls ? 0 : undefined} onScroll={onScroll}>
        {children}
      </ul>
      {/* Each photo already says what it shows. */}
      <p className={styles.counter} aria-hidden="true">
        {current} / {count}
      </p>
    </div>
  );
}
