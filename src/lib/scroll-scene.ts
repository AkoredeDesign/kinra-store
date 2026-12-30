import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* The one place ScrollTrigger is registered. Import GSAP from here only, and
   only for what CSS cannot do in every browser: scroll-linked movement. */
gsap.registerPlugin(ScrollTrigger);

const MOTION_OK = "(prefers-reduced-motion: no-preference)";

interface Options {
  start?: string;
  /** Only where this media query matches. */
  only?: string;
  /** Seconds to catch up with the scroll; without it the target follows exactly. */
  lag?: number;
}

/**
 * Moves `target` in step with the scroll while `trigger` crosses the screen.
 * `from` and `to` are read again whenever sizes change. Does nothing under
 * reduced motion, or where `only` does not match. Returns the cleanup, which
 * also removes the transform.
 */
export function scrollLinked(
  trigger: Element,
  target: Element,
  axis: "x" | "y",
  from: () => number,
  to: () => number,
  { start = "top bottom", only, lag }: Options = {},
): () => void {
  const media = gsap.matchMedia();
  media.add([MOTION_OK, only].filter(Boolean).join(" and "), () => {
    gsap.fromTo(
      target,
      { [axis]: from },
      {
        [axis]: to,
        ease: "none",
        scrollTrigger: { trigger, start, end: "bottom top", scrub: lag ?? true, invalidateOnRefresh: true },
      },
    );
  });
  refreshAfterFonts();
  return () => media.revert();
}

/**
 * Reports how far the page has scrolled through `trigger`, 0 to 1: from where
 * the sticky `stage` in it sticks to where the bottom of `trigger` reaches the
 * bottom of the screen. Only where one of `only` matches, and never under
 * reduced motion. Returns the cleanup.
 */
export function scrollProgress(trigger: Element, stage: Element, only: string[], report: (progress: number) => void): () => void {
  const media = gsap.matchMedia();
  media.add(only.map((query) => `${MOTION_OK} and ${query}`).join(", "), () => {
    const update = (self: ScrollTrigger) => report(self.progress);
    const start = () => `top ${Number.parseFloat(getComputedStyle(stage).top) || 0}px`;
    ScrollTrigger.create({ trigger, start, end: "bottom bottom", onUpdate: update, onRefresh: update });
  });
  refreshAfterFonts();
  return () => media.revert();
}

let refreshQueued = false;

/** Text widths, and the page height, change when the web fonts arrive. One refresh for all the scenes of a page. */
function refreshAfterFonts() {
  if (refreshQueued) return;
  refreshQueued = true;
  void document.fonts.ready.then(() => {
    requestAnimationFrame(() => {
      refreshQueued = false;
      ScrollTrigger.refresh();
    });
  });
}
