// npm run shots -- <name> [--step=<suffix>]
// Takes the set <name> from scripts/shots.config.mjs (max 6) into
// docs/screenshots/<name>/. --step=2 adds "-2" to each file name, so a later
// round does not overwrite an earlier one. Uses the existing production build,
// or the development server for the sets listed in devSets.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { startProdServer } from "./lib/prod-server.mjs";
import { BAG_STORAGE_KEY } from "../src/lib/bag.ts";
import { devSets, sampleBag, shots, sizes } from "./shots.config.mjs";

const args = process.argv.slice(2);
const name = args.find((a) => !a.startsWith("--"));
const step = args.find((a) => a.startsWith("--step="))?.slice("--step=".length);
const set = shots[name];
if (!set || (step !== undefined && !/^[\w-]+$/.test(step))) {
  console.error(`Usage: npm run shots -- <name> [--step=<suffix>]\nSets: ${Object.keys(shots).join(", ")}`);
  process.exit(1);
}
if (set.length > 6) {
  console.error(`At most 6 screenshots per set; "${name}" has ${set.length}.`);
  process.exit(1);
}

const dir = `docs/screenshots/${name}`;
mkdirSync(dir, { recursive: true });
const dev = devSets.includes(name);
const server = await startProdServer(3312, { dev });
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  for (const shot of set) {
    const size = sizes[shot.size];
    const page = await browser.newPage({ viewport: size, isMobile: shot.size === "phone", hasTouch: shot.size === "phone" });
    if (shot.bag) await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [BAG_STORAGE_KEY, JSON.stringify(sampleBag)]);
    // The development server compiles the page on the first visit.
    const response = await page.goto(server.url + shot.path, { waitUntil: "networkidle", timeout: dev ? 120_000 : 30_000 });
    if (!response?.ok()) throw new Error(`${shot.path} answered ${response?.status()}`);
    await page.evaluate(() => document.fonts.ready);
    // The development server's own badge. A tall element is captured on a taller
    // screen, where the fixed header and the parked skip link would cover it.
    const fixed = shot.selector ? 'header, a[href="#main"] { visibility: hidden; }' : "";
    await page.addStyleTag({ content: `nextjs-portal { display: none; } ${fixed}` });
    if (shot.click) {
      await page.getByRole("button", { name: shot.click, exact: true }).click();
      await page.waitForTimeout(1000);
    }
    if (shot.hover) {
      await page.locator(shot.hover).hover();
      await page.waitForTimeout(1000);
    }
    if (shot.selector) {
      // Lets a reveal finish.
      await page.locator(shot.selector).first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(1200);
    }
    const file = `${dir}/${shot.name}-${size.width}x${size.height}${step ? `-${step}` : ""}.png`;
    await (shot.selector ? page.locator(shot.selector).first() : page).screenshot({ path: file });
    console.log(file);
    await page.close();
  }
} finally {
  await browser?.close();
  server.stop();
}
