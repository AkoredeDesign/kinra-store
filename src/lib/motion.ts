/**
 * Motion tokens (rules: MOTION.md). Each key is the name of a CSS custom
 * property in src/styles/tokens.css with the same value; npm run check:tokens
 * fails if the two drift apart. No other timing numbers in components.
 */
export const motionTokens = {
  /** Buttons, chips and the hovers of controls. */
  "--motion-duration-ui": "450ms",
  /** Drawer, sheets, dialogs and accordions. */
  "--motion-duration-panel": "600ms",
  /** The cards of The Edit changing size. */
  "--motion-duration-step": "800ms",
  /** One card along in The Edit, the gallery's crossfade, the second photo of a card. */
  "--motion-duration-slide": "900ms",
  "--motion-duration-story": "900ms",
  "--motion-duration-reveal": "1000ms",
  /** A photo growing under the pointer. */
  "--motion-duration-zoom": "1000ms",
  "--motion-duration-heading": "1100ms",
  "--motion-duration-image": "1300ms",
  "--motion-duration-hero": "1600ms",
  /** The band on the home page, one copy of its words along. */
  "--motion-duration-band": "40000ms",
  "--motion-stagger": "100ms",
  /** Anything still waiting to enter by then is shown. */
  "--motion-entrance-failsafe": "3000ms",
  "--motion-ease": "cubic-bezier(0.33, 0, 0.2, 1)",
} as const;

export type MotionTokenName = keyof typeof motionTokens;
type TimeTokenName = Exclude<MotionTokenName, "--motion-ease">;

/** A time token in milliseconds. */
export function ms(name: TimeTokenName): number {
  return Number.parseFloat(motionTokens[name]);
}

/** Where parallax and smooth scrolling belong: a mouse or trackpad, and no wish for less motion. */
export const FINE_POINTER = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export const motionLimits = {
  /** Parallax travel, as a share of the height of the frame. Desktop only. */
  parallaxShare: 0.08,
  /** How long the scroll band takes to catch up with the scroll, in seconds. */
  scrubSeconds: 1,
  /** Lenis: the share of the remaining way covered per frame. */
  scrollLerp: 0.14,
  /** Pixels per millisecond (a laptop screen in 0.3 s): faster than this, content is shown without its entrance. */
  flyingSpeed: 3,
  /** Content on the first screen waits this long after the fonts are ready. */
  entranceDelayMs: 60,
  /** How long the button says "Added" before the bag opens. */
  addedLabelMs: 1500,
} as const;
