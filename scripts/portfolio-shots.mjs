// npm run shots:portfolio
// The pictures of README.md (docs/readme/) and of the Ecom Elevate /work card
// (docs/portfolio/), from the existing production build.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { sampleStorage } from "./lib/sample-storage.mjs";
import { startProdServer } from "./lib/prod-server.mjs";

const MAX_KB = 150;
const desktop = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };
/** open: the accessible name of a button to press first. */
const readme = [
  { name: "home-desktop", path: "/", size: desktop },
  { name: "home-phone", path: "/", size: phone },
  { name: "collection-filters", path: "/collections?activity=run&colour=black", size: desktop },
  { name: "product", path: "/products/mira", size: desktop },
  { name: "bag-drawer", path: "/products/mira", size: desktop, filled: true, open: "Bag, 3 items" },
  { name: "checkout", path: "/checkout", size: desktop, filled: true },
];

mkdirSync("docs/readme", { recursive: true });
mkdirSync("docs/portfolio", { recursive: true });

async function save(image, file) {
  const { width, height, size } = await image.toFile(file);
  const kb = Math.round(size / 1024);
  console.log(`${file}: ${width} x ${height}, ${kb} KB`);
  if (kb > MAX_KB) throw new Error(`${file} is over ${MAX_KB} KB`);
}

const server = await startProdServer(3317);
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  for (const { name, path, size, filled, open } of readme) {
    const isPhone = size === phone;
    // Motion off: everything stands in its final place.
    const context = await browser.newContext({ viewport: size, deviceScaleFactor: isPhone ? 2 : 1, isMobile: isPhone, hasTouch: isPhone, reducedMotion: "reduce" });
    const page = await context.newPage();
    if (filled) await page.addInitScript(...sampleStorage);
    const response = await page.goto(server.url + path, { waitUntil: "networkidle" });
    if (!response.ok()) throw new Error(`${path} answered ${response.status()}`);
    await page.evaluate(() => document.fonts.ready);
    if (open) {
      await page.getByRole("button", { name: open, exact: true }).click();
      await page.getByRole("dialog").waitFor();
      await page.waitForLoadState("networkidle");
    }
    await page.waitForTimeout(800);
    const shot = await page.screenshot();
    await save(sharp(shot).webp({ quality: 82, effort: 6 }), `docs/readme/${name}.webp`);
    if (isPhone) await save(sharp(shot).jpeg({ quality: 84, mozjpeg: true }), "docs/portfolio/kinra-card-phone.jpg");
    await context.close();
  }
} finally {
  await browser?.close();
  server.stop();
}
// The photo is 3:2 already, so nothing is cut and her head stays clear of the top.
await save(sharp("public/hero/desktop-1536.webp").resize(1200, 800).jpeg({ quality: 84, mozjpeg: true }), "docs/portfolio/kinra-card-3x2.jpg");
