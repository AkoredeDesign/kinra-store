import type { CSSProperties } from "react";
import {
  Bellefair,
  Bodoni_Moda,
  Cormorant,
  DM_Sans,
  Figtree,
  Fraunces,
  Gilda_Display,
  Instrument_Serif,
  Italiana,
  Jost,
  Libre_Caslon_Display,
  Manrope,
  Marcellus,
  Newsreader,
  Noto_Serif_Display,
  Playfair,
  Syncopate,
  Tenor_Sans,
} from "next/font/google";

/* Phase 1 samples only: the chosen fonts move to src/styles/fonts.ts and this
   folder is deleted. Not preloaded, because a visitor never needs all 18. */
const instrumentSerif = Instrument_Serif({ weight: "400", preload: false });
// The optical size axis is what gives these three their thin, high-contrast
// display cut. next/font only serves it together with the full weight axis.
const bodoniModa = Bodoni_Moda({ axes: ["opsz"], preload: false });
const newsreader = Newsreader({ axes: ["opsz"], preload: false });
const fraunces = Fraunces({ axes: ["opsz"], preload: false });
const gildaDisplay = Gilda_Display({ weight: "400", preload: false });
const italiana = Italiana({ weight: "400", preload: false });

// Round 2: condensed, thin and high contrast.
const notoSerifDisplay = Noto_Serif_Display({ axes: ["wdth"], preload: false });
const playfair = Playfair({ axes: ["opsz"], preload: false });
const bellefair = Bellefair({ weight: "400", preload: false });
const libreCaslonDisplay = Libre_Caslon_Display({ weight: "400", preload: false });
const cormorant = Cormorant({ weight: "300", preload: false });

const jost = Jost({ weight: "300", preload: false });
const tenorSans = Tenor_Sans({ weight: "400", preload: false });
const syncopate = Syncopate({ weight: "400", preload: false });
const marcellus = Marcellus({ weight: "400", preload: false });

const dmSans = DM_Sans({ weight: ["400", "500"], preload: false });
const figtree = Figtree({ weight: ["400", "500"], preload: false });
const manrope = Manrope({ weight: ["400", "500"], preload: false });

export interface Candidate {
  id: string;
  name: string;
  note: string;
  /** Measured in Chrome: "Move beautifully." at 72px or "KINRA" at 96px without letter-spacing, and the latin woff2 served. */
  facts: string;
  style: CSSProperties;
}

export interface WordmarkCandidate extends Candidate {
  /** Width of "KINRA" in em without letter-spacing, so large sizes can be fitted. */
  em: number;
}

export const headlines: Candidate[] = [
  { id: "instrument-serif", name: "Instrument Serif", note: "400, its only weight", facts: "418 px wide, 429 px in the fallback; 14.7 KB", style: { fontFamily: instrumentSerif.style.fontFamily, fontWeight: 400 } },
  { id: "bodoni-moda", name: "Bodoni Moda", note: "400, its lightest weight; optical size 96", facts: "563 px wide, 584 px in the fallback; 45.2 KB", style: { fontFamily: bodoniModa.style.fontFamily, fontWeight: 400, fontVariationSettings: '"opsz" 96' } },
  { id: "gilda-display", name: "Gilda Display", note: "400, its only weight", facts: "563 px wide, 568 px in the fallback; 12.9 KB", style: { fontFamily: gildaDisplay.style.fontFamily, fontWeight: 400 } },
  { id: "newsreader", name: "Newsreader", note: "300, optical size 72", facts: "541 px wide, 539 px in the fallback; 128.8 KB", style: { fontFamily: newsreader.style.fontFamily, fontWeight: 300, fontVariationSettings: '"opsz" 72' } },
  { id: "italiana", name: "Italiana", note: "400, its only weight", facts: "497 px wide, 545 px in the fallback; 9.9 KB", style: { fontFamily: italiana.style.fontFamily, fontWeight: 400 } },
  { id: "fraunces", name: "Fraunces", note: "300, optical size 144", facts: "442 px wide, 590 px in the fallback; 65.6 KB", style: { fontFamily: fraunces.style.fontFamily, fontWeight: 300, fontVariationSettings: '"opsz" 144' } },
  { id: "noto-serif-display", name: "Noto Serif Display", note: "300, width 62.5 (its most condensed)", facts: "450 px wide, 599 px in the fallback; 74.6 KB", style: { fontFamily: notoSerifDisplay.style.fontFamily, fontWeight: 300, fontVariationSettings: '"wdth" 62.5' } },
  { id: "playfair", name: "Playfair", note: "300, optical size 1200 (its largest)", facts: "473 px wide, 543 px in the fallback; 107.3 KB", style: { fontFamily: playfair.style.fontFamily, fontWeight: 300, fontVariationSettings: '"opsz" 1200' } },
  { id: "bellefair", name: "Bellefair", note: "400, its only weight", facts: "465 px wide, 474 px in the fallback; 10.7 KB", style: { fontFamily: bellefair.style.fontFamily, fontWeight: 400 } },
  { id: "libre-caslon-display", name: "Libre Caslon Display", note: "400, its only weight", facts: "459 px wide, 471 px in the fallback; 15.7 KB", style: { fontFamily: libreCaslonDisplay.style.fontFamily, fontWeight: 400 } },
  { id: "cormorant", name: "Cormorant", note: "300; close to the Cormorant Garamond used on Halden", facts: "482 px wide, 495 px in the fallback; 21.3 KB", style: { fontFamily: cormorant.style.fontFamily, fontWeight: 300 } },
];

export const wordmarks: WordmarkCandidate[] = [
  { id: "jost", name: "Jost", note: "300", facts: "255 px wide, 282 px in the fallback; 9.6 KB", em: 2.66, style: { fontFamily: jost.style.fontFamily, fontWeight: 300 } },
  { id: "tenor-sans", name: "Tenor Sans", note: "400, its only weight", facts: "330 px wide, 321 px in the fallback; 10.0 KB", em: 3.44, style: { fontFamily: tenorSans.style.fontFamily, fontWeight: 400 } },
  { id: "syncopate", name: "Syncopate", note: "400", facts: "353 px wide, 482 px in the fallback; 10.3 KB", em: 3.68, style: { fontFamily: syncopate.style.fontFamily, fontWeight: 400 } },
  { id: "marcellus", name: "Marcellus", note: "400, its only weight", facts: "280 px wide, 342 px in the fallback; 13.9 KB", em: 2.92, style: { fontFamily: marcellus.style.fontFamily, fontWeight: 400 } },
];

export const bodies: Candidate[] = [
  { id: "dm-sans", name: "DM Sans", note: "400 and 500", facts: "36.1 KB", style: { fontFamily: dmSans.style.fontFamily } },
  { id: "figtree", name: "Figtree", note: "400 and 500", facts: "19.7 KB", style: { fontFamily: figtree.style.fontFamily } },
  { id: "manrope", name: "Manrope", note: "400 and 500", facts: "23.9 KB", style: { fontFamily: manrope.style.fontFamily } },
];
