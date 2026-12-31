// npm run brand:card
// Photographs the development-only page /dev/share-card with the site's own
// fonts into public/og/default.jpg, 1200 x 630. Run it again when the hero
// photo, the tagline or the fonts change.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { startProdServer } from "./lib/prod-server.mjs";

const FILE = "public/og/default.jpg";
const MAX_KB = 150;
const size = { width: 1200, height: 630 };
const server = await startProdServer(3314, { dev: true });
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ viewport: size, reducedMotion: "reduce" });
  await page.goto(`${server.url}/dev/share-card`, { waitUntil: "networkidle", timeout: 120_000 });
  await page.addStyleTag({ content: "nextjs-portal { display: none; } html { scrollbar-gutter: auto; }" });
  await page.evaluate(() => document.fonts.ready);
  // The fallback fonts would look nearly right, so make sure of the real ones.
  const missing = await page.evaluate(() =>
    ["[data-share-card] h1", "[data-share-card] p"].filter((selector) => {
      const { fontFamily, fontSize, fontWeight } = getComputedStyle(document.querySelector(selector));
      const [first] = fontFamily.split(",");
      const loaded = [...document.fonts].some((f) => f.family.replaceAll('"', "") === first.replaceAll('"', "") && f.status === "loaded");
      return !loaded || !document.fonts.check(`${fontWeight} ${fontSize} ${first}`);
    }),
  );
  if (missing.length) throw new Error(`The font did not load for ${missing.join(", ")}`);
  // The room the site keeps for the scrollbar would leave a white strip at the right.
  const width = await page.locator("[data-share-card] img").evaluate((img) => img.getBoundingClientRect().right);
  const room = await page.evaluate(() => document.body.getBoundingClientRect().width);
  if (width !== size.width || room !== size.width) throw new Error(`The photo is ${width} px wide and the page ${room}, not ${size.width}`);
  const shot = await page.screenshot({ clip: { x: 0, y: 0, ...size } });
  mkdirSync("public/og", { recursive: true });
  const info = await sharp(shot).jpeg({ quality: 82, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(FILE);
  const kb = Math.round(info.size / 1024);
  console.log(`${FILE}: ${info.width} x ${info.height}, ${kb} KB`);
  if (kb > MAX_KB) throw new Error(`More than ${MAX_KB} KB`);
} finally {
  await browser?.close();
  server.stop();
}
