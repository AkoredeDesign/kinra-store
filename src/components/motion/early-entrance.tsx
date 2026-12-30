import { motionLimits } from "@/lib/motion";

/* What onceInView in src/lib/in-view.ts does for the first screen. Measuring
   the height makes the browser ask for the fonts, so that "ready" waits for them. */
const SCRIPT = `(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.currentScript.parentElement;
  void box.offsetHeight;
  document.fonts.ready.then(() => setTimeout(() => {
    for (const node of box.querySelectorAll('[data-reveal="wait"]')) node.dataset.reveal = "shown";
  }, ${motionLimits.entranceDelayMs}));
})()`;

/**
 * Last inside a box on the first screen: starts the entrance of what is in it
 * when the fonts are ready, without waiting for the page's scripts, which take
 * seconds on a slow laptop. The components take over from there. On a visit
 * from another page it does not run, and they do all of it.
 */
export function EarlyEntrance() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
