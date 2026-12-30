"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { playOnce } from "@/lib/in-view";
import styles from "./reveal.module.css";

interface RevealProps {
  as?: "div" | "p" | "ul";
  /** Position among siblings that enter together: each waits one stagger step more. */
  index?: number;
  /** The children enter in turn, each by its own --index. */
  group?: boolean;
  className?: string;
  "aria-label"?: string;
  children: ReactNode;
}

/**
 * Fades and lifts its content in, once. In anything inside marked
 * data-reveal-image, which must cut what overflows, the photo settles as well. Never put the largest
 * photo of the first screen in here: it is the LCP.
 */
export function Reveal({ as: Tag = "div", index = 0, group = false, className, children, ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    return playOnce(element, () => {
      element.dataset.reveal = "shown";
    });
  }, []);

  return (
    <Tag
      {...rest}
      ref={ref as Ref<never>}
      className={[styles.reveal, group ? styles.group : styles.single, className].filter(Boolean).join(" ")}
      style={group ? undefined : ({ "--index": index } as CSSProperties)}
      data-reveal="wait"
      // EarlyEntrance may have played it before React arrives.
      suppressHydrationWarning
      data-reveal-group={group ? "" : undefined}
    >
      {children}
    </Tag>
  );
}
