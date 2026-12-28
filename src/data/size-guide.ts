import type { Size } from "./types";

type Range = [from: number, to: number];

export const SIZE_GUIDE_LABEL = "Guide only. Concept store.";
export const SIZE_GUIDE_INTRO = "Body measurements. Measure close to the skin and keep the tape level.";

/** Body measurements in cm. Inches are worked out from these. */
export const sizeGuide: { size: Size; bust: Range; waist: Range; hips: Range }[] = [
  { size: "xs", bust: [80, 84], waist: [60, 64], hips: [86, 90] },
  { size: "s", bust: [84, 88], waist: [64, 68], hips: [90, 94] },
  { size: "m", bust: [88, 94], waist: [68, 74], hips: [94, 100] },
  { size: "l", bust: [94, 100], waist: [74, 80], hips: [100, 106] },
  { size: "xl", bust: [100, 108], waist: [80, 88], hips: [106, 114] },
];

/** To the nearest half inch. */
export function toInches(cm: number): number {
  return Math.round((cm / 2.54) * 2) / 2;
}
