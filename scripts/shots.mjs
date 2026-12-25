// npm run shots -- <name> [--step=<suffix>]
// Takes the set <name> from scripts/shots.config.mjs (max 6) into
// docs/screenshots/<name>/. --step=2 adds "-2" to each file name, so a later
// round does not overwrite an earlier one. Uses the existing production build.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { startProdServer } from "./lib/prod-server.mjs";
import { shots, sizes } from "./shots.config.mjs";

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
const server = await startProdServer(3312);
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  for (const shot of set) {
    const size = sizes[shot.size];
    const page = await browser.newPage({ viewport: size });
    const response = await page.goto(server.url + shot.path, { waitUntil: "networkidle" });
    if (!response?.ok()) throw new Error(`${shot.path} answered ${response?.status()}`);
    await page.evaluate(() => document.fonts.ready);
    const file = `${dir}/${shot.name}-${size.width}x${size.height}${step ? `-${step}` : ""}.png`;
    await (shot.selector ? page.locator(shot.selector).first() : page).screenshot({ path: file });
    console.log(file);
    await page.close();
  }
} finally {
  await browser?.close();
  server.stop();
}
