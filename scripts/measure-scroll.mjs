// npm run measure:scroll -- [path ...] [--runs=N] [--without=smooth,parallax,blur,band] [--compare] [--headed]
// How smoothly the page scrolls: Chrome at 1440x900 with the CPU slowed down 4
// times, and a wheel turned by about 100px every 16 ms for 6 s (down, and back
// up from the end), after one pass that does not count: a new browser compiles
// its shaders on the first one, which one in daily use has done. Prints the times between frames (requestAnimationFrame)
// and the long tasks, as the median over the runs. Uses the existing build.
// --without switches parts of the page off, to see what they cost. --compare
// measures the page as it is and then without each part, in turn in every run,
// so that a busy moment of the machine does not fall on one of them only.
// Exits 1 over the limit (p95 above 25 ms, or a frame above 100 ms), except
// with --compare.
import { chromium } from "@playwright/test";
import { FINE_POINTER } from "../src/lib/motion.ts";
import { startProdServer } from "./lib/prod-server.mjs";

const PARTS = ["smooth", "parallax", "blur", "band"];
const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const paths = args.filter((a) => !a.startsWith("--"));
if (!paths.length) paths.push("/", "/collections/leggings", "/products/mira");
const runs = Number(option("runs") ?? 1);
const without = (option("without") ?? "").split(",").filter(Boolean);
if (!Number.isInteger(runs) || runs < 1 || without.some((part) => !PARTS.includes(part))) {
  console.error(`Usage: npm run measure:scroll -- [path ...] [--runs=N] [--without=${PARTS.join(",")}] [--compare] [--headed]`);
  process.exit(1);
}
const variants = args.includes("--compare") ? [[], ...PARTS.map((part) => [part])] : [without];

/** Runs in the page before its own scripts. */
function prepare({ off, finePointer }) {
  const real = window.matchMedia.bind(window);
  // Smooth scrolling asks for exactly this query; parallax asks for it with a width.
  window.matchMedia = (query) => {
    const hit = (off.includes("smooth") && query === finePointer) || (off.includes("parallax") && query.includes("hover: hover") && query.includes("min-width: 1024px"));
    return real(hit ? "not all" : query);
  };
  const css = [
    off.includes("blur") && "*, *::before, *::after { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }",
    off.includes("band") && "[data-band] > * { animation: none !important; }",
  ].filter(Boolean);
  document.addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style");
    style.textContent = css.join("\n");
    document.head.append(style);
  });
}

function record() {
  const store = { frames: [], tasks: [], on: true };
  window.__scroll = store;
  new PerformanceObserver((list) => store.on && store.tasks.push(...list.getEntries().map((e) => e.duration))).observe({ type: "longtask" });
  let last;
  requestAnimationFrame(function frame(now) {
    if (last !== undefined) store.frames.push(now - last);
    last = now;
    if (store.on) requestAnimationFrame(frame);
  });
}

/** Turns the wheel for `time` ms, by the clock: a hand does not wait for a slow page. */
async function turnWheel(cdp, end, time) {
  const start = performance.now();
  let [sent, at, direction] = [0, 0, 1];
  const wheels = [];
  while (performance.now() - start < time) {
    if (sent * 16 <= performance.now() - start) {
      wheels.push(cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 720, y: 450, deltaX: 0, deltaY: 100 * direction }));
      sent += 1;
      at += 100 * direction;
      if (at >= end || at <= 0) direction = -direction;
    }
    await sleep(2);
  }
  await Promise.all(wheels);
}

const sleep = (time) => new Promise((resolve) => setTimeout(resolve, time));

async function measure(browser, url, off, warmUp = false) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
  const page = await context.newPage();
  await page.addInitScript(prepare, { off, finePointer: FINE_POINTER });
  const response = await page.goto(url, { waitUntil: "networkidle" });
  if (!response?.ok()) throw new Error(`${url} answered ${response?.status()}`);
  // Until the first screen has entered: see MOTION.md.
  await sleep(2500);
  const cdp = await context.newCDPSession(page);
  const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  await page.mouse.move(720, 450);
  if (warmUp) {
    await turnWheel(cdp, end, 4000);
    return context.close();
  }
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.evaluate(record);
  await turnWheel(cdp, end, 6000);
  const { frames, tasks } = await page.evaluate(() => {
    window.__scroll.on = false;
    return window.__scroll;
  });
  await context.close();
  if (frames.length < 30) throw new Error(`${url}: only ${frames.length} frames; is the window covered?`);
  frames.sort((a, b) => a - b);
  const share = (p) => frames[Math.min(frames.length - 1, Math.floor(p * frames.length))];
  return {
    median: share(0.5),
    p95: share(0.95),
    max: frames.at(-1),
    over33: frames.filter((f) => f > 34).length,
    over50: frames.filter((f) => f > 51).length,
    tasks: tasks.length,
    longest: Math.max(0, ...tasks),
  };
}

const middle = (values) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
let failed = false;
const server = await startProdServer(3314);
let browser;
let finished = false;
try {
  browser = await chromium.launch({ channel: "chrome", headless: !args.includes("--headed") });
  // Wheel events that a lost browser never answers would be waited for without end.
  browser.on("disconnected", () => {
    if (finished) return;
    console.error("Chrome closed before the measurement was done.");
    process.exit(1);
  });
  const results = new Map();
  for (const path of paths) await measure(browser, server.url + path, [], true);
  for (let run = 1; run <= runs; run += 1) {
    for (const path of paths) {
      for (const off of variants) {
        const key = `${path}|${off.join("+")}`;
        const result = await measure(browser, server.url + path, off);
        results.set(key, [...(results.get(key) ?? []), result]);
        console.log(`run ${run} ${path}${off.length ? ` without ${off.join("+")}` : ""}: p95 ${result.p95.toFixed(0)}, max ${result.max.toFixed(0)}`);
      }
    }
  }
  const table = [];
  for (const [key, list] of results) {
    const [path, off] = key.split("|");
    const of = (name) => Number(middle(list.map((r) => r[name])).toFixed(1));
    const row = { page: path, without: off || "-", "median ms": of("median"), "p95 ms": of("p95"), "max ms": of("max"), "worst max": Number(Math.max(...list.map((r) => r.max)).toFixed(1)), ">33 ms": of("over33"), ">50 ms": of("over50"), "long tasks": of("tasks"), "longest ms": of("longest") };
    table.push(row);
    if (row["p95 ms"] > 25 || row["max ms"] > 100) failed = true;
  }
  console.log(`CPU slowed 4 times, 1440x900, ${runs} run(s) each, medians over the runs`);
  console.table(table);
} finally {
  finished = true;
  await browser?.close();
  server.stop();
}
process.exit(failed && !args.includes("--compare") ? 1 : 0);
