"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { motionLimits } from "@/lib/motion";
import { scrollLinked } from "@/lib/scroll-scene";
import styles from "./parallax.module.css";

interface ParallaxProps {
  className?: string;
  /**
   * For the frame at the top of the page, matching this media query only: the
   * image starts exactly where it is, uncropped, and falls behind as the page
   * scrolls. The gap that opens above it is always off screen.
   */
  atTop?: string;
  children: ReactNode;
}

/**
 * Lets an image drift inside its frame as the page scrolls. The frame's size
 * comes from `className` (an aspect ratio); the content fills it.
 */
export function Parallax({ className, atTop, children }: ParallaxProps) {
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!frame.current || !layer.current) return;
    if (atTop) return scrollLinked(frame.current, layer.current, "y", () => 0, () => motionLimits.parallaxPx, { start: "top top", only: atTop });
    const travel = () => (window.innerWidth < 768 ? motionLimits.phoneParallaxMaxPx : motionLimits.parallaxPx);
    return scrollLinked(frame.current, layer.current, "y", () => -travel() / 2, () => travel() / 2);
  }, [atTop]);

  return (
    <div ref={frame} className={[styles.frame, className].filter(Boolean).join(" ")}>
      <div ref={layer} className={styles.layer} style={{ "--spare": atTop ? "0px" : `${motionLimits.parallaxPx / 2}px` } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}
