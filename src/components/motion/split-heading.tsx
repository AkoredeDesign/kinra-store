"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { playOnce } from "@/lib/in-view";
import styles from "./split-heading.module.css";

interface SplitHeadingProps {
  as?: "h1" | "h2" | "h3";
  text: string;
  id?: string;
  className?: string;
}

/** The lines the browser has broken the text into, read without touching the page. */
function readLines(node: Node, text: string): string[] {
  const lines: string[] = [];
  const range = document.createRange();
  let lastTop = Number.NEGATIVE_INFINITY;
  for (const { 0: word, index } of text.matchAll(/\S+/g)) {
    range.setStart(node, index);
    range.setEnd(node, index + word.length);
    const { top, height } = range.getBoundingClientRect();
    if (top > lastTop + height / 2) {
      lines.push(word);
      lastTop = top;
    } else {
      lines[lines.length - 1] += ` ${word}`;
    }
  }
  return lines;
}

/**
 * Raises a heading line by line from behind a mask, once: on the first screen
 * when the fonts are ready, further down when it is reached. It is split only
 * for as long as it moves, so no line break ever changes, and goes back to
 * plain text at once when the width does.
 */
export function SplitHeading({ as: Tag = "h2", text, id, className }: SplitHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [lines, setLines] = useState<string[] | null>(null);
  const [shown, setShown] = useState(false);

  useLayoutEffect(() => {
    const heading = ref.current;
    if (!heading) return;
    return playOnce(heading, () => {
      const node = heading.firstChild;
      // Not loaded only when the failsafe has run out: then it just shows.
      if (node && document.fonts.status === "loaded") {
        flushSync(() => setLines(readLines(node, text)));
        // The lines have to be drawn below their masks once before they can rise.
        heading.getBoundingClientRect();
        flushSync(() => setShown(true));
      }
      heading.dataset.reveal = "shown";
    });
  }, [text]);

  useEffect(() => {
    if (!lines) return;
    const width = window.innerWidth;
    const reset = () => {
      if (window.innerWidth !== width) setLines(null);
    };
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, [lines]);

  return (
    <Tag ref={ref} id={id} className={[styles.heading, className].filter(Boolean).join(" ")} data-reveal="wait">
      {lines
        ? lines.map((line, i) => (
            <span key={i} className={styles.line}>
              <span
                className={styles.text}
                data-shown={shown}
                style={{ "--index": i } as CSSProperties}
                onTransitionEnd={i === lines.length - 1 ? () => setLines(null) : undefined}
              >
                {line}{" "}
              </span>
            </span>
          ))
        : text}
    </Tag>
  );
}
