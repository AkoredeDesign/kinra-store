/**
 * Motion tokens (rules: MOTION.md). Each key is the name of a CSS custom
 * property in src/styles/tokens.css with the same value; npm run check:tokens
 * fails if the two drift apart. No other timing numbers in components.
 */
export const motionTokens = {
  /** Anything the user acts on: size select, add to bag, bag open. */
  "--motion-duration-ui": "200ms",
  /** The second photo on a product card. */
  "--motion-duration-hover": "300ms",
  "--motion-duration-base": "700ms",
  "--motion-duration-slow": "1000ms",
  "--motion-duration-hero": "1400ms",
  "--motion-stagger-min": "80ms",
  "--motion-stagger-max": "100ms",
  /** A heading still waiting for the fonts by then is shown. */
  "--motion-entrance-failsafe": "3000ms",
  "--motion-ease-out": "cubic-bezier(0.16, 1, 0.3, 1)",
  "--motion-ease-in-out": "cubic-bezier(0.65, 0, 0.35, 1)",
} as const;

export type MotionTokenName = keyof typeof motionTokens;
type TimeTokenName = Extract<MotionTokenName, `--motion-duration-${string}` | `--motion-stagger-${string}`>;

/** Duration or stagger in milliseconds. */
export function ms(name: TimeTokenName): number {
  return Number.parseFloat(motionTokens[name]);
}

/** Duration or stagger in seconds, for GSAP. */
export function seconds(name: TimeTokenName): number {
  return ms(name) / 1000;
}

export const motionLimits = {
  /** Parallax travel cap on phones, in px. */
  phoneParallaxMaxPx: 24,
  /** Parallax travel on larger screens, in px. */
  parallaxPx: 64,
  /** If the browser has not reported on an observed element by then, it is shown. */
  revealFailsafeMs: 3000,
  /** How long the button says "Added" before the bag opens. */
  addedLabelMs: 1500,
} as const;
