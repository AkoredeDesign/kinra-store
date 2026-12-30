"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { ArrowIcon } from "@/components/ui/icons";
import { prefersReducedMotion } from "@/lib/in-view";
import { ms } from "@/lib/motion";
import { tween } from "@/lib/tween";
import styles from "./the-edit.module.css";

const [SECOND, REST] = [0.86, 0.72];

/**
 * How large a card is, and how far it moves left (in card widths) to close the
 * gaps that the smaller cards before it leave, `offset` places after the active one.
 */
function step(offset: number) {
  if (offset <= 0) return { size: 1, shift: 0 };
  if (offset === 1) return { size: SECOND, shift: 0 };
  return { size: REST, shift: -(1 - SECOND) - (offset - 2) * (1 - REST) };
}

/**
 * A row that scrolls sideways and snaps. Every place in it is as large as the
 * active card, so its height and its scroll positions never change; the cards
 * step down inside their places with transforms.
 */
export function EditCarousel({ line, label, children }: { line: string; label: string; children: ReactNode[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const stop = useRef<(() => void) | null>(null);
  const [active, setActive] = useState(0);
  const [last, setLast] = useState(children.length - 1);

  /** From the left edge of one place to the next. */
  function pitch(): number {
    const [first, second] = scroller.current?.querySelectorAll("li") ?? [];
    return first && second ? second.offsetLeft - first.offsetLeft : 1;
  }

  useEffect(() => {
    const track = scroller.current;
    if (!track) return;
    const observer = new ResizeObserver(() => setLast(Math.round((track.scrollWidth - track.clientWidth) / pitch())));
    observer.observe(track);
    return () => {
      observer.disconnect();
      release();
    };
  }, []);

  function release() {
    stop.current?.();
    stop.current = null;
    scroller.current?.style.removeProperty("scroll-snap-type");
  }

  function onScroll() {
    // While a button moves the row, the button has already said which card is next.
    if (stop.current || !scroller.current) return;
    setActive(Math.min(children.length - 1, Math.max(0, Math.round(scroller.current.scrollLeft / pitch()))));
  }

  function go(to: number) {
    const track = scroller.current;
    if (!track || to < 0 || to > last) return;
    release();
    setActive(to);
    const from = track.scrollLeft;
    const distance = Math.min(to * pitch(), track.scrollWidth - track.clientWidth) - from;
    if (prefersReducedMotion()) {
      track.scrollLeft = from + distance;
      return;
    }
    // Snapping would pull against every step of the way.
    track.style.scrollSnapType = "none";
    stop.current = tween(ms("--motion-duration-slide"), (eased) => (track.scrollLeft = from + distance * eased), release);
  }

  return (
    <div className={styles.carousel}>
      <div className={styles.bar}>
        <p className={styles.line}>{line}</p>
        <div className={styles.controls}>
          <button type="button" className={styles.previous} aria-label="Previous piece" aria-disabled={active === 0} onClick={() => go(active - 1)}>
            <ArrowIcon />
          </button>
          <button type="button" className={styles.next} aria-label="Next piece" aria-disabled={active >= last} onClick={() => go(active + 1)}>
            <ArrowIcon />
          </button>
        </div>
      </div>
      {/* A hand on the row takes over from a button. */}
      <div ref={scroller} className={styles.scroller} onScroll={onScroll} onPointerDown={release} onWheel={release}>
        <Reveal as="ul" group className={styles.row} aria-label={label}>
          {children.map((card, i) => {
            const { size, shift } = step(i - active);
            return (
              <li key={i} className={styles.place} data-active={i === active} style={{ "--index": i, "--size": size, "--shift": shift } as CSSProperties}>
                {card}
              </li>
            );
          })}
        </Reveal>
      </div>
    </div>
  );
}
