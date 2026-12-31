// npm run shots -- <name> [--step=<suffix>]
// Takes the set <name> from scripts/shots.config.mjs (max 6) into
// docs/screenshots/<name>/. --step=2 adds "-2" to each file name, so a later
// round does not overwrite an earlier one. Uses the existing production build,
// or the development server for the sets listed in devSets.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { startProdServer } from "./lib/prod-server.mjs";
import { sampleStorage } from "./lib/sample-storage.mjs";
import { ORDER_STORAGE_KEY } from "../src/lib/order.ts";
import { devSets, sampleOrder, shots, sizes } from "./shots.config.mjs";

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
    if (shot.bag) await page.addInitScript(...sampleStorage);
    if (shot.order) await page.addInitScript(([key, value]) => sessionStorage.setItem(key, value), [ORDER_STORAGE_KEY, JSON.stringify(sampleOrder)]);
    // The development server compiles the page on the first visit.
    const response = await page.goto(server.url + shot.path, { waitUntil: "networkidle", timeout: dev ? 120_000 : 30_000 });
    if (!response?.ok()) throw new Error(`${shot.path} answered ${response?.status()}`);
    await page.evaluate(() => document.fonts.ready);
    // The first screen enters: see MOTION.md.
    await page.waitForTimeout(3000);
    // The development server's own badge. A tall element is captured on a taller
    // screen, where the fixed header and the parked skip link would cover it.
    const fixed = shot.selector ? 'header, a[href="#main"] { visibility: hidden; }' : "";
    await page.addStyleTag({ content: `nextjs-portal { display: none; } ${fixed}` });
    if (shot.click) {
      await page.getByRole("button", { name: shot.click, exact: true }).click();
      await page.waitForTimeout(1000);
    }
    if (shot.open) {
      await page.locator(shot.open).first().click();
      await page.waitForTimeout(1000);
    }
    if (shot.type) {
      await page.keyboard.type(shot.type);
      await page.waitForTimeout(1500);
    }
    if (shot.hover) {
      await page.locator(shot.hover).hover();
      await page.waitForTimeout(3000);
    }
    if (shot.selector) {
      // Lets a reveal finish.
      await page.locator(shot.selector).first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(3000);
    }
    if (shot.scrollTo) {
      const top = await page.locator(shot.scrollTo).evaluate((node) => node.getBoundingClientRect().top + scrollY);
      // Half a screen at a time, so that every reveal and lazy photo on the way starts.
      for (let y = 0; y < top; y += size.height / 2) {
        await page.evaluate((to) => scrollTo(0, to), y);
        await page.waitForTimeout(100);
      }
      await page.evaluate((to) => scrollTo(0, to), top + shot.past * size.height);
      await page.waitForTimeout(3000);
    }
    const file = `${dir}/${shot.name}-${size.width}x${size.height}${step ? `-${step}` : ""}.png`;
    if (shot.with) {
      await page.locator(shot.with).scrollIntoViewIfNeeded();
      await page.waitForTimeout(3000);
      const [first, second] = [await page.locator(shot.selector).boundingBox(), await page.locator(shot.with).boundingBox()];
      const scrolled = await page.evaluate(() => scrollY);
      const clip = { x: 0, y: first.y + scrolled, width: size.width, height: second.y + second.height - first.y };
      await page.screenshot({ path: file, fullPage: true, clip });
    } else if (shot.selector) await page.locator(shot.selector).first().screenshot({ path: file });
    else await page.screenshot({ path: file, clip: shot.clip });
    console.log(file);
    await page.close();
  }
} finally {
  await browser?.close();
  server.stop();
}
