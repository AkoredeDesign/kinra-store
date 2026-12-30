import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { onSmoothScroll } from "./smooth-scroll";

/* The one place ScrollTrigger is registered. Import GSAP from here only, and
   only for what CSS cannot do in every browser: scroll-linked movement. */
gsap.registerPlugin(ScrollTrigger);
onSmoothScroll(() => ScrollTrigger.update());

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

  return withFontRefresh(() => media.revert());
}

/**
 * Reports how far the page has scrolled through `trigger`, 0 to 1: from its top
 * at the top of the screen to its bottom at the bottom. Only where `only`
 * matches, and never under reduced motion. Returns the cleanup.
 */
export function scrollProgress(trigger: Element, only: string, report: (progress: number) => void): () => void {
  const media = gsap.matchMedia();
  media.add(`${MOTION_OK} and ${only}`, () => {
    const update = (self: ScrollTrigger) => report(self.progress);
    ScrollTrigger.create({ trigger, start: "top top", end: "bottom bottom", onUpdate: update, onRefresh: update });
  });
  return withFontRefresh(() => media.revert());
}

/** Text widths, and the page height, change when the web fonts arrive. */
function withFontRefresh(cleanup: () => void): () => void {
  let active = true;
  void document.fonts.ready.then(() => {
    if (active) ScrollTrigger.refresh();
  });
  return () => {
    active = false;
    cleanup();
  };
}
