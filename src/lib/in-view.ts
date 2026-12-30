import { motionLimits, ms } from "./motion";

/** True while the element is still below the screen. */
function isBelowScreen(element: Element): boolean {
  return element.getBoundingClientRect().top >= window.innerHeight;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Calls `play` once: on the first screen shortly after the fonts are ready,
 * and further down when the top of the element passes 88% of the screen. If
 * neither has been settled within the failsafe time, `play` is called anyway.
 * `play` may only remove a hidden state. Returns the cleanup.
 */
function onceInView(element: Element, play: () => void): () => void {
  let stopped = false;
  let delay = 0;
  const failsafe = window.setTimeout(finish, ms("--motion-entrance-failsafe"));
  const observer = new IntersectionObserver(
    (entries) => {
      window.clearTimeout(failsafe);
      if (entries.some((entry) => entry.isIntersecting)) finish();
    },
    // Everything above the line counts, so a jump down the page skips nothing.
    { rootMargin: "1000000px 0px -12% 0px" },
  );
  void document.fonts.ready.then(() => {
    if (stopped) return;
    if (isBelowScreen(element)) observer.observe(element);
    else delay = window.setTimeout(finish, motionLimits.entranceDelayMs);
  });

  function stop() {
    stopped = true;
    window.clearTimeout(failsafe);
    window.clearTimeout(delay);
    observer.disconnect();
  }
  function finish() {
    stop();
    play();
  }
  return stop;
}

/**
 * A frame later: reading the animations at once would make the browser work out
 * the styles again for each of the elements that enter together.
 */
function finishWhenStill(element: HTMLElement) {
  requestAnimationFrame(() => {
    void Promise.allSettled(element.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => {
      element.dataset.reveal = "done";
    });
  });
}

/**
 * Takes over an element that CSS hides from the first paint (data-reveal="wait",
 * with a failsafe in CSS) and plays its entrance once. `play` must set
 * data-reveal to "shown"; when the movement is over it becomes "done", which
 * has no styles. Does nothing if it has played, or the failsafe has shown it.
 */
export function playOnce(element: HTMLElement, play: () => void): (() => void) | undefined {
  const state = element.dataset.reveal;
  if (state === "done" || prefersReducedMotion()) return;
  // Already played by EarlyEntrance.
  if (state === "shown") {
    finishWhenStill(element);
    return;
  }
  const hidden = "revealGroup" in element.dataset ? element.firstElementChild : element;
  if (!hidden || (!isBelowScreen(element) && getComputedStyle(hidden).opacity !== "0")) {
    element.dataset.reveal = "done";
    return;
  }
  element.dataset.reveal = "hidden";
  return onceInView(element, () => {
    play();
    finishWhenStill(element);
  });
}
