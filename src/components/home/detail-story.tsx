"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { scrollProgress } from "@/lib/scroll-scene";
import styles from "./detail-story.module.css";

/** Where the stage sticks: the same conditions as in detail-story.module.css. */
const PINNED = ["(min-width: 1024px) and (min-height: 600px)", "(max-width: 767.98px) and (min-height: 480px)"];

export interface Detail {
  name: string;
  text: string;
  photo: ReactNode;
  /** The object-position that keeps the subject in the upright crop on phones. */
  focus: string;
}

/**
 * On wide screens and on phones a tall track with a sticky stage: scrolling
 * shows the photos in turn. CSS alone decides the layout, so the script never
 * moves anything. Elsewhere, and under reduced motion, plain photos with captions.
 */
export function DetailStory({ title, details }: { title: string; details: Detail[] }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const count = details.length;

  useEffect(() => {
    if (!track.current || !stage.current) return;
    return scrollProgress(track.current, stage.current, PINNED, (progress) => {
      setActive(Math.min(count - 1, Math.floor(progress * count)));
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
    });
  }, [count]);

  return (
    <section ref={track} className={styles.track} data-surface="dark" data-parallax-scene aria-labelledby="details-title">
      <div ref={stage} className={styles.stage}>
        <SplitHeading id="details-title" text={title} className={`display-2 ${styles.title}`} />
        <ul className={styles.list} role="list">
          {details.map(({ name, text, photo, focus }, i) => (
            <li key={name} className={styles.item} data-active={i === active} data-shown={i <= active} style={{ "--index": i, "--focus": focus } as CSSProperties}>
              <div className={styles.photo}>
                <Reveal>
                  <div className={styles.mask} data-reveal-image>
                    {photo}
                  </div>
                </Reveal>
              </div>
              <p className={styles.caption}>
                <span className={styles.name}>{name}:</span> {text}
              </p>
            </li>
          ))}
        </ul>
        <span className={styles.line} aria-hidden="true">
          <span ref={bar} className={styles.bar} />
        </span>
      </div>
    </section>
  );
}
