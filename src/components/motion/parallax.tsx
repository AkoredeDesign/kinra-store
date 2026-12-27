"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { motionLimits } from "@/lib/motion";
import { scrollLinked } from "@/lib/scroll-scene";
import styles from "./parallax.module.css";

/**
 * Lets an image drift inside its frame as the page scrolls. The frame's size
 * comes from `className` (an aspect ratio); the content fills it.
 */
export function Parallax({ className, children }: { className?: string; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!frame.current || !layer.current) return;
    const travel = () => (window.innerWidth < 768 ? motionLimits.phoneParallaxMaxPx : motionLimits.parallaxPx);
    return scrollLinked(frame.current, layer.current, "y", () => -travel() / 2, () => travel() / 2);
  }, []);

  return (
    <div ref={frame} className={[styles.frame, className].filter(Boolean).join(" ")}>
      <div ref={layer} className={styles.layer} style={{ "--spare": `${motionLimits.parallaxPx / 2}px` } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}
