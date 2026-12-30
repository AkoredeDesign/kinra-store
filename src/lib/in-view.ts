import { motionLimits, ms } from "./motion";

/** True while the element is still below the screen. */
function isBelowScreen(element: Element): boolean {
  return element.getBoundingClientRect().top >= window.innerHeight;
}

let [lastTop, lastTime, speed, waiting] = [0, 0, 0, 0];

/** The speed over the last 100 ms or so, as two events can be very close; a jump down the page is a single one, and has none. */
function onScroll({ timeStamp }: Event) {
  const time = timeStamp - lastTime;
  if (time <= 0) return;
  const top = window.scrollY;
  speed = time < 150 ? speed + (Math.abs(top - lastTop) / time - speed) * Math.min(1, time / 100) : 0;
  [lastTop, lastTime] = [top, timeStamp];
}

/** Follows the speed for as long as something still waits to enter. Returns the end of it. */
function watchSpeed(): () => void {
  if (waiting === 0) window.addEventListener("scroll", onScroll, { passive: true });
  waiting += 1;
  return () => {
    waiting -= 1;
    if (waiting === 0) window.removeEventListener("scroll", onScroll);
  };
}

/** True while the page flies past too fast for an entrance to be seen. */
function isFlying(): boolean {
  return speed > motionLimits.flyingSpeed && performance.now() - lastTime < 150;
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
  const unwatch = watchSpeed();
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
    if (stopped) return;
    stopped = true;
    unwatch();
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
 * What is reached while the page flies past is shown without its entrance: many
 * at once are what made fast scrolling stutter on slow machines.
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
    if (isFlying()) {
      element.dataset.reveal = "done";
      return;
    }
    play();
    finishWhenStill(element);
  });
}
