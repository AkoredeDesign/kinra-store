"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { FINE_POINTER, motionLimits } from "@/lib/motion";
import { scrollLinked } from "@/lib/scroll-scene";
import styles from "./parallax.module.css";

const DESKTOP = `(min-width: 1024px) and ${FINE_POINTER}`;

interface ParallaxProps {
  className?: string;
  children: ReactNode;
}

/**
 * For the photo at the top of a page, on desktops only: it starts exactly
 * where it is, uncropped, and falls behind as the page scrolls. The gap that
 * opens above it is always off screen. The frame's size comes from
 * `className`; the image fills it.
 */
export function Parallax({ className, children }: ParallaxProps) {
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = frame.current;
    if (!outer || !layer.current) return;
    const travel = () => outer.clientHeight * motionLimits.parallaxShare;
    return scrollLinked(outer, layer.current, "y", () => 0, travel, { start: "top top", only: DESKTOP });
  }, []);

  return (
    <div ref={frame} className={[styles.frame, className].filter(Boolean).join(" ")}>
      <div ref={layer} className={styles.layer}>
        {children}
      </div>
    </div>
  );
}
