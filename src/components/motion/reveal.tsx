"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { isBelowScreen, onceInView, prefersReducedMotion } from "@/lib/in-view";
import styles from "./reveal.module.css";

interface RevealProps {
  /** Position among siblings that enter together: each waits one stagger step more. */
  index?: number;
  className?: string;
  children: ReactNode;
}

/** Fades and lifts its content in, once. Content already on screen at load is left alone. */
export function Reveal({ index = 0, className, children }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion() || !isBelowScreen(element)) return;
    const show = () => {
      element.dataset.reveal = "shown";
    };
    element.dataset.reveal = "hidden";
    const stop = onceInView(element, show);
    return () => {
      stop();
      delete element.dataset.reveal;
    };
  }, []);

  return (
    <div ref={ref} className={[styles.reveal, className].filter(Boolean).join(" ")} style={{ "--index": index } as CSSProperties}>
      {children}
    </div>
  );
}
