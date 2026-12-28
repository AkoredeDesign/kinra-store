"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { isBelowScreen, onceInView, prefersReducedMotion } from "@/lib/in-view";
import styles from "./split-heading.module.css";

interface SplitHeadingProps {
  as?: "h1" | "h2" | "h3";
  text: string;
  id?: string;
  className?: string;
  /** For a heading on screen at load: it stays out of sight until the fonts are ready, then rises. */
  entrance?: boolean;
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
 * Raises a heading line by line from behind a mask, once. It is split only
 * after the fonts have loaded and only while still below the screen, and goes
 * back to plain text when the reveal ends or the width changes. With `entrance`
 * it plays on screen instead, unless the failsafe has already shown the heading.
 */
export function SplitHeading({ as: Tag = "h2", text, id, className, entrance = false }: SplitHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [lines, setLines] = useState<string[] | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    const width = window.innerWidth;

    void document.fonts.ready.then(() => {
      const heading = ref.current;
      const node = heading?.firstChild;
      if (cancelled || !heading || !node) return;
      if (entrance) {
        if (getComputedStyle(heading).opacity === "0") setLines(readLines(node, text));
        else setShown(true);
        return;
      }
      if (!isBelowScreen(heading)) return;
      setLines(readLines(node, text));
      stop = onceInView(heading, () => setShown(true));
    });

    function reset() {
      if (window.innerWidth === width) return;
      cancelled = true;
      stop?.();
      setLines(null);
      setShown(true);
    }
    window.addEventListener("resize", reset);
    return () => {
      cancelled = true;
      stop?.();
      window.removeEventListener("resize", reset);
      setLines(null);
      setShown(false);
    };
  }, [text, entrance]);

  // The lines have to be drawn below their masks once before they can rise.
  useEffect(() => {
    if (!entrance || !lines) return;
    const frame = requestAnimationFrame(() => {
      ref.current?.getBoundingClientRect();
      setShown(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [entrance, lines]);

  const waiting = entrance && !lines && !shown;

  return (
    <Tag ref={ref} id={id} className={[className, waiting && styles.waiting].filter(Boolean).join(" ")}>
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
