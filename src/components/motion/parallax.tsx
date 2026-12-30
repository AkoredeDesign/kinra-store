"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { FINE_POINTER, motionLimits } from "@/lib/motion";
import { scrollLinked } from "@/lib/scroll-scene";
import styles from "./parallax.module.css";

/** The same condition as in parallax.module.css. */
const DESKTOP = `(min-width: 1024px) and ${FINE_POINTER}`;

interface ParallaxProps {
  className?: string;
  /**
   * For the frame at the top of the page: the image starts exactly where it
   * is, uncropped, and falls behind as the page scrolls. The gap that opens
   * above it is always off screen.
   */
  atTop?: boolean;
  children: ReactNode;
}

/**
 * Lets an image drift inside its frame as the page scrolls, on desktops only.
 * The frame's size comes from `className` (an aspect ratio); the image fills
 * it. In a pinned scene, the section marked data-parallax-scene sets the pace.
 */
export function Parallax({ className, atTop = false, children }: ParallaxProps) {
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = frame.current;
    if (!outer || !layer.current) return;
    const travel = () => outer.clientHeight * motionLimits.parallaxShare;
    if (atTop) return scrollLinked(outer, layer.current, "y", () => 0, travel, { start: "top top", only: DESKTOP });
    const scene = outer.closest("[data-parallax-scene]") ?? outer;
    return scrollLinked(scene, layer.current, "y", () => -travel() / 2, () => travel() / 2, { only: DESKTOP });
  }, [atTop]);

  return (
    <div ref={frame} className={[styles.frame, className].filter(Boolean).join(" ")}>
      <div ref={layer} className={atTop ? styles.layer : `${styles.layer} ${styles.spare}`} style={{ "--share": `${motionLimits.parallaxShare * 100}%` } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}
