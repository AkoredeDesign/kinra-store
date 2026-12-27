import { DM_Sans, Jost } from "next/font/google";
import localFont from "next/font/local";

/**
 * The one place fonts are chosen. Everything else uses the variables:
 * --font-display (only through the display classes in
 * src/styles/typography.css), --font-wordmark and --font-body.
 */

// Google's latin cut of Bodoni Moda at optical size 96, weight 400 (14 KB).
// Its size-matched fallback is declared in src/styles/typography.css.
const display = localFont({
  src: "../fonts/bodoni-moda-96-latin-400.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-display",
  adjustFontFallback: false,
  fallback: ["Kinra Display Fallback", "serif"],
});

const wordmark = Jost({
  weight: "300",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-wordmark",
  adjustFontFallback: true,
  fallback: ["sans-serif"],
});

const body = DM_Sans({
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body",
  adjustFontFallback: true,
  fallback: ["system-ui", "sans-serif"],
});

export const fontVariables = `${display.variable} ${wordmark.variable} ${body.variable}`;
