import { Inter } from "next/font/google";

/**
 * The one place fonts are chosen. Inter is TEMPORARY: Phase 1 replaces it
 * after the owner picks from the samples page (/dev/fonts).
 */
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const fontVariables = sans.variable;
