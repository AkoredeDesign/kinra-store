// npm run measure:cls -- [path ...] [--runs=N] [--sizes=320x640,390x844] [--dev] [--filled]
// Layout shift on Slow 4G with the cache off: load plus a full scroll, by
// default 3 runs at 320x640, 390x844 and 1440x900, on the existing build. The
// sizes run side by side, each in its own context with its own slow network.
// --filled starts with the pieces of shots.config.mjs in the bag and the favourites.
// --dev uses the development server, for pages that are a 404 in production.
// A run that is not 0 prints which elements shifted. Exits 1 over the limit
// (0 below 768 wide, under 0.001 from there up).
import { chromium } from "@playwright/test";
import { sampleStorage } from "./lib/sample-storage.mjs";
import { startProdServer } from "./lib/prod-server.mjs";

const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const paths = args.filter((a) => !a.startsWith("--"));
if (!paths.length) paths.push("/");
const runs = Number(option("runs") ?? 3);
const sizes = (option("sizes") ?? "320x640,390x844,1440x900").split(",").map((s) => s.split("x").map(Number));
if (!Number.isInteger(runs) || runs < 1 || sizes.some((s) => s.length !== 2 || !s.every((n) => n > 0))) {
  console.error("Usage: npm run measure:cls -- [path ...] [--runs=N] [--sizes=320x640,390x844] [--dev]");
  process.exit(1);
}

function observeShifts() {
  window.__shifts = [];
  const rect = (r) => `${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`;
  const label = (node) =>
    node instanceof Element ? `${node.tagName.toLowerCase()}.${String(node.className).split(" ")[0]}` : (node?.nodeName ?? "removed node");
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.hadRecentInput) continue;
      const sources = entry.sources.map((s) => `${label(s.node)} ${rect(s.previousRect)} -> ${rect(s.currentRect)}`);
      window.__shifts.push({ value: entry.value, text: `${entry.value.toFixed(5)} at ${Math.round(entry.startTime)} ms: ${sources.join("; ")}` });
    }
  }).observe({ type: "layout-shift", buffered: true });
}

async function measure(browser, url, width, height) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 562.5,
    downloadThroughput: (1.44 * 1024 * 1024) / 8,
    uploadThroughput: (675 * 1024) / 8,
  });
  await page.addInitScript(observeShifts);
  if (args.includes("--filled")) await page.addInitScript(...sampleStorage);
  const response = await page.goto(url, { waitUntil: "load", timeout: 120_000 });
  if (!response?.ok()) throw new Error(`${url} answered ${response?.status()}`);
  await page.evaluate(() => document.fonts.ready);
  // Until the first screen has entered: see MOTION.md.
  await page.waitForTimeout(2500);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= total; y += Math.round(height / 2)) {
    await page.evaluate((top) => scrollTo(0, top), y);
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(2000);
  const shifts = await page.evaluate(() => window.__shifts);
  await context.close();
  return shifts;
}

let failed = false;
const server = await startProdServer(3313, { dev: args.includes("--dev") });
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  for (const path of paths) {
    await Promise.all(
      sizes.map(async ([width, height]) => {
        const values = [];
        for (let run = 1; run <= runs; run += 1) {
          const shifts = await measure(browser, server.url + path, width, height);
          const cls = shifts.reduce((sum, s) => sum + s.value, 0);
          values.push(cls);
          if (width < 768 ? cls > 0 : cls >= 0.001) failed = true;
          for (const shift of shifts) console.log(`  ${width}x${height} run ${run}: ${shift.text}`);
        }
        console.log(`${path} ${width}x${height}: ${values.map((v) => (v === 0 ? "0" : v.toFixed(5))).join(", ")}`);
      }),
    );
  }
} finally {
  await browser?.close();
  server.stop();
}
process.exit(failed ? 1 : 0);
