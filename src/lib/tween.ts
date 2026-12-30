import { motionTokens } from "./motion";

const [x1, y1, x2, y2] = motionTokens["--motion-ease"].match(/[\d.]+/g)!.map(Number) as [number, number, number, number];
const bezier = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;

/** The easing token, for movement that CSS cannot make. */
export function ease(progress: number): number {
  let [low, high] = [0, 1];
  for (let i = 0; i < 20; i += 1) {
    const middle = (low + high) / 2;
    if (bezier(x1, x2, middle) < progress) low = middle;
    else high = middle;
  }
  return bezier(y1, y2, high);
}

/** Reports eased progress from 0 to 1 on every frame, then calls `done`. Returns a way to stop it. */
export function tween(durationMs: number, step: (eased: number) => void, done: () => void): () => void {
  const start = performance.now();
  let frame = requestAnimationFrame(function run(now) {
    const progress = Math.min(1, Math.max(0, now - start) / durationMs);
    step(progress === 1 ? 1 : ease(progress));
    if (progress < 1) frame = requestAnimationFrame(run);
    else done();
  });
  return () => cancelAnimationFrame(frame);
}
