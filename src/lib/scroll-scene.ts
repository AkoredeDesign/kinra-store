import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* The one place ScrollTrigger is registered. Import GSAP from here only, and
   only for what CSS cannot do in every browser: scroll-linked movement. */
gsap.registerPlugin(ScrollTrigger);

/**
 * Moves `target` in step with the scroll while `trigger` crosses the screen.
 * `from` and `to` are read again whenever sizes change. Does nothing under
 * reduced motion. Returns the cleanup, which also removes the transform.
 */
export function scrollLinked(trigger: Element, target: Element, axis: "x" | "y", from: () => number, to: () => number): () => void {
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.fromTo(
      target,
      { [axis]: from },
      {
        [axis]: to,
        ease: "none",
        scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      },
    );
  });

  // Text widths, and the page height, change when the web fonts arrive.
  let active = true;
  void document.fonts.ready.then(() => {
    if (active) ScrollTrigger.refresh();
  });
  return () => {
    active = false;
    media.revert();
  };
}
