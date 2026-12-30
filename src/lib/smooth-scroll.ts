import type Lenis from "lenis";
import { FINE_POINTER, motionLimits } from "./motion";

/* Lenis smooths the wheel only. It moves the real scroll position, so sticky,
   anchors, the keyboard and focus work as usual. Fetched only where it is used. */
let lenis: Lenis | null = null;
let holds = 0;
const listeners = new Set<() => void>();

/** Calls back on every smoothed scroll step. */
export function onSmoothScroll(listener: () => void) {
  listeners.add(listener);
}

/** Stops smooth scrolling while an overlay is open. Returns the release. */
export function holdSmoothScroll(): () => void {
  holds += 1;
  lenis?.stop();
  return () => {
    holds -= 1;
    if (holds === 0) lenis?.start();
  };
}

/** Runs for a mouse or trackpad, never for touch or under reduced motion. Returns the cleanup. */
export function startSmoothScroll(): () => void {
  const media = window.matchMedia(FINE_POINTER);
  let active = true;

  async function sync() {
    if (!media.matches) {
      lenis?.destroy();
      lenis = null;
      return;
    }
    const { default: Lenis } = await import("lenis");
    if (!active || !media.matches || lenis) return;
    lenis = new Lenis({
      lerp: motionLimits.scrollLerp,
      autoRaf: true,
      // Left to the browser: a sideways swipe over a carousel, and the wheel inside an open overlay.
      virtualScroll: ({ deltaX, deltaY }) => holds === 0 && Math.abs(deltaY) > Math.abs(deltaX),
    });
    lenis.on("scroll", () => listeners.forEach((listener) => listener()));
    if (holds > 0) lenis.stop();
  }

  // Whatever else moves the page wins over a glide that is still running.
  function yieldScroll() {
    if (holds === 0) lenis?.reset();
  }

  const load = () => void sync();
  load();
  media.addEventListener("change", load);
  for (const type of ["keydown", "pointerdown", "popstate"]) window.addEventListener(type, yieldScroll, true);
  return () => {
    active = false;
    media.removeEventListener("change", load);
    for (const type of ["keydown", "pointerdown", "popstate"]) window.removeEventListener(type, yieldScroll, true);
    lenis?.destroy();
    lenis = null;
  };
}
