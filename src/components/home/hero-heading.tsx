"use client";

import { Fragment, useLayoutEffect, useRef, type CSSProperties } from "react";
import { playOnce } from "@/lib/in-view";
import styles from "./hero-heading.module.css";

/**
 * The headline of the hero, which rises word by word. The words are apart in
 * the server's HTML already, unlike the lines of SplitHeading, so that
 * EarlyEntrance can play it before the page's scripts have started.
 */
export function HeroHeading({ text, className }: { text: string; className: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const heading = ref.current;
    if (!heading) return;
    return playOnce(heading, () => {
      heading.dataset.reveal = "shown";
    });
  }, []);

  return (
    <h1 ref={ref} className={`${styles.heading} ${className}`} data-reveal="wait" suppressHydrationWarning>
      {text.split(" ").map((word, i) => (
        <Fragment key={word}>
          {i > 0 && " "}
          <span className={styles.word}>
            <span className={styles.text} style={{ "--index": i } as CSSProperties}>
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </h1>
  );
}
