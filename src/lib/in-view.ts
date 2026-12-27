import { motionLimits } from "./motion";

/** True while the element is still below the screen, so hiding it cannot be seen. */
export function isBelowScreen(element: Element): boolean {
  return element.getBoundingClientRect().top >= window.innerHeight;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Calls `reveal` once, when 15% of the element (or a third of the screen) is
 * showing. The observer always reports soon after it starts; if it has not
 * within the failsafe time, `reveal` is called anyway. `reveal` may only
 * remove a hidden state. Returns the cleanup.
 */
export function onceInView(element: Element, reveal: () => void): () => void {
  const failsafe = window.setTimeout(finish, motionLimits.revealFailsafeMs);
  const observer = new IntersectionObserver(
    (entries) => {
      window.clearTimeout(failsafe);
      const enough = entries.some(
        ({ isIntersecting, intersectionRatio, intersectionRect }) =>
          isIntersecting && (intersectionRatio >= 0.15 || intersectionRect.height >= window.innerHeight / 3),
      );
      if (enough) finish();
    },
    { threshold: [0, 0.03, 0.06, 0.1, 0.15] },
  );
  observer.observe(element);

  function stop() {
    window.clearTimeout(failsafe);
    observer.disconnect();
  }
  function finish() {
    stop();
    reveal();
  }
  return stop;
}
