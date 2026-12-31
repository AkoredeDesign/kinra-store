// npm run sweep [-- --only=<text>]
// Walks through every route on the existing production build, in one browser
// context, one page after another. The page loads once at 320 and is then
// resized to 390, 768 and 1440. --only keeps the routes that contain <text>.
// Each route: status, horizontal overflow, console errors and warnings, failed
// requests, alt texts, photos that did not load, layout shift, axe at 390 and
// 1440, and its metadata. Then the JavaScript of each route and what a cold
// phone load transfers. Motion is off here, as in the tests: measure:cls and
// motion.spec.ts look at the site with motion on. Exits 1 on any failure, and
// writes everything to test-results/sweep.json.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";
import { collections } from "../src/data/collections.ts";
import { contentPages } from "../src/data/content.ts";
import { products } from "../src/data/products.ts";
import { ORDER_STORAGE_KEY } from "../src/lib/order.ts";
import { SITE_NAME } from "../src/lib/site.ts";
import { SITE_URL } from "../src/lib/site-url.ts";
import { startProdServer } from "./lib/prod-server.mjs";
import { sampleStorage } from "./lib/sample-storage.mjs";
import { sampleOrder } from "./shots.config.mjs";

const WIDTHS = [320, 390, 768, 1440];
const AXE_WIDTHS = [390, 1440];
const MAX_TITLE = 60;
const MAX_DESCRIPTION = 160;
const only = process.argv.find((a) => a.startsWith("--only="))?.slice("--only=".length) ?? "";

/** filled: pieces in the bag and the favourites. shows: a heading that proves it. order: a demo order was just placed. */
const routes = [
  { path: "/" },
  { path: "/collections" },
  ...collections.map(({ slug }) => ({ path: `/collections/${slug}` })),
  { path: "/collections/leggings?activity=run&colour=black" },
  ...products.flatMap(({ slug, colourways }) => colourways.map(({ colour }, i) => ({ path: `/products/${slug}${i ? `?colour=${colour}` : ""}` }))),
  ...contentPages.map(({ path }) => ({ path })),
  { path: "/cart" },
  { path: "/cart", filled: true, shows: "Summary" },
  { path: "/favourites" },
  { path: "/favourites", filled: true },
  { path: "/search?q=leg" },
  { path: "/checkout", filled: true, shows: "Contact" },
  { path: "/checkout/confirmation", redirect: "/" },
  { path: "/checkout/confirmation", order: true, shows: "Thank you. This was a concept order." },
  { path: "/no-such-page", status: 404 },
].filter(({ path }) => path.includes(only));

if (!routes.length) {
  console.error(`No route contains "${only}".`);
  process.exit(1);
}

// Chrome warns about unused preloads only some seconds after the load, so one page of each kind is kept open longer.
const LINGER_MS = 6000;
const LINGER = new Set(["/", "/collections", "/collections/leggings", "/products/mira", "/about", "/cart", "/favourites", "/search?q=leg", "/checkout"]);

const nameOf = ({ path, filled, order, redirect }) => path + (filled ? " (filled)" : order ? " (order)" : redirect ? ` (to ${redirect})` : "");
const kb = (bytes) => Math.round(bytes / 1024);

/** Runs in the page: loads the lazy photos, passes every part of the page and waits for the photos. */
async function settle() {
  const frame = () => new Promise((done) => requestAnimationFrame(() => done()));
  for (const img of document.images) img.loading = "eager";
  for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
    scrollTo(0, y);
    await frame();
  }
  scrollTo(0, 0);
  // Up to 10 s: whatever is still missing then has no naturalWidth, and is reported.
  for (let i = 0; i < 200 && [...document.images].some((img) => !img.complete); i += 1) await new Promise((done) => setTimeout(done, 50));
  await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null)));
  await frame();
  await frame();
}

/** Runs in the page. */
function inspect() {
  const images = [...document.images].filter((img) => img.getAttribute("src") || img.getAttribute("srcset"));
  const shift = window.__shift ?? 0;
  window.__shift = 0;
  return {
    // Not clientWidth: that counts the reserved scrollbar room and would hide 15 px.
    overflow: Math.floor(document.documentElement.scrollWidth - document.body.getBoundingClientRect().width),
    images: images.length,
    noAlt: images.filter((img) => !img.hasAttribute("alt")).map((img) => img.currentSrc || img.src),
    broken: images.filter((img) => !img.naturalWidth).map((img) => img.currentSrc || img.src),
    shift,
  };
}

/** Runs in the page. */
function readMeta() {
  const all = (selector) => [...document.querySelectorAll(selector)].map((node) => node.getAttribute("content") ?? "");
  return {
    titles: [...document.querySelectorAll("head title, body > title")].map((node) => node.textContent),
    h1: document.querySelectorAll("h1").length,
    description: all('meta[name="description"]'),
    robots: all('meta[name="robots"]'),
    ogTitle: all('meta[property="og:title"]'),
    ogDescription: all('meta[property="og:description"]'),
    ogImage: all('meta[property="og:image"]'),
    ogSite: all('meta[property="og:site_name"]'),
    card: all('meta[name="twitter:card"]'),
    twitterImage: all('meta[name="twitter:image"]'),
  };
}

const imageStatus = new Map();
async function metaProblems(meta, server) {
  const problems = [];
  const expect = (pass, text) => pass || problems.push(text);
  const [title = ""] = meta.titles;
  const [description = ""] = meta.description;
  const [ogImage = ""] = meta.ogImage;
  expect(meta.titles.length === 1 && title, `${meta.titles.length} titles`);
  expect(title.length <= MAX_TITLE, `title of ${title.length} characters`);
  expect(meta.description.length === 1 && description, `${meta.description.length} descriptions`);
  expect(description.length <= MAX_DESCRIPTION, `description of ${description.length} characters`);
  expect(meta.h1 === 1, `${meta.h1} h1`);
  expect(meta.robots.some((r) => r.includes("noindex")), "no noindex");
  expect(meta.ogTitle.length === 1 && meta.ogTitle[0], "no og:title");
  expect(meta.ogDescription[0] === description, "og:description is not the description");
  expect(meta.ogSite[0] === SITE_NAME, "no og:site_name");
  expect(meta.card[0] === "summary_large_image", `twitter:card is ${meta.card[0]}`);
  expect(ogImage.startsWith(`${SITE_URL}/`), `og:image is ${ogImage || "missing"}`);
  expect(meta.twitterImage[0] === ogImage, "twitter:image is not og:image");
  if (ogImage.startsWith(SITE_URL)) {
    if (!imageStatus.has(ogImage)) {
      const res = await fetch(server + ogImage.slice(SITE_URL.length));
      imageStatus.set(ogImage, res.ok && res.headers.get("content-type")?.startsWith("image/"));
    }
    expect(imageStatus.get(ogImage), `og:image ${ogImage} is not served`);
  }
  return problems;
}

/** The scripts in the page's HTML, gzipped. Next 16 no longer prints them in the build output. */
const sizes = new Map();
function firstLoadJs(html) {
  const files = new Set([...html.matchAll(/<script\b[^>]*\bsrc="\/_next\/(static\/[^"?]+\.js)[^"]*"[^>]*>/g)].filter(([tag]) => !/nomodule/i.test(tag)).map((m) => m[1]));
  let total = 0;
  for (const file of files) {
    if (!sizes.has(file)) sizes.set(file, gzipSync(readFileSync(`.next/${decodeURIComponent(file)}`)).length);
    total += sizes.get(file);
  }
  return total;
}

const failures = [];
const results = [];
const transfers = [];
let cssPreloads = 0;
const started = Date.now();
const server = await startProdServer(3315);
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({ viewport: { width: WIDTHS[0], height: 900 }, reducedMotion: "reduce" });
  await context.addInitScript(() => {
    window.__shift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__shift += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  const page = await context.newPage();
  let current;
  let last = Date.now();
  const fail = (text) => {
    failures.push(`${nameOf(current)}: ${text}`);
    current.failed = true;
  };
  page.on("console", (message) => {
    // The browser's own line about the 404 that was asked for.
    if (current.status === 404 && message.location().url.endsWith(current.path)) return;
    // Next preloads the style sheets of the pages that the links lead to. Counted, not a fault of the page.
    if (/_next\/static\/\S+\.css was preloaded using link preload but not used/.test(message.text())) {
      cssPreloads += 1;
      return;
    }
    if (["error", "warning"].includes(message.type())) fail(`console ${message.type()}: ${message.text()} ${message.location().url}`);
  });
  page.on("pageerror", (error) => fail(`page error: ${error.message}`));
  page.on("response", (res) => {
    if (res.status() >= 400 && !(current.status === 404 && res.url().endsWith(current.path))) fail(`${res.status()} for ${res.url()}`);
  });
  page.on("requestfailed", (req) => {
    // Aborted: the page moved on, or another size of the photo was chosen. A photo that is really missing shows up as broken.
    if (req.failure()?.errorText !== "net::ERR_ABORTED") fail(`request failed: ${req.url()} ${req.failure()?.errorText}`);
  });

  console.log(`${"route".padEnd(52)}status  overflow  photos  CLS at ${WIDTHS.join("/")}  axe  meta  JS gz   s`);
  for (const route of routes) {
    current = route;
    await page.setViewportSize({ width: WIDTHS[0], height: 900 });
    if (route.filled) await page.evaluate(...sampleStorage);
    if (route.order) await page.evaluate(([key, value]) => sessionStorage.setItem(key, value), [ORDER_STORAGE_KEY, JSON.stringify(sampleOrder)]);
    const response = await page.goto(server.url + route.path, { waitUntil: "load" });
    const status = response.status();
    if (status !== (route.status ?? 200)) fail(`status ${status}`);
    const js = firstLoadJs(await response.text());
    if (route.redirect) {
      const arrived = await page.waitForURL(server.url + route.redirect, { timeout: 10_000 }).then(() => true, () => false);
      if (!arrived) fail(`stayed on ${page.url()}`);
      await page.waitForLoadState("networkidle");
    }
    if (route.shows) {
      const shown = await page.getByRole("heading", { name: route.shows, exact: true }).waitFor({ timeout: 10_000 }).then(() => true, () => false);
      if (!shown) fail(`no heading "${route.shows}"`);
    }
    await page.evaluate(() => document.fonts.ready);
    // Read once the first width has settled: a streamed page is briefly there twice.
    let meta;
    let metaFaults = [];
    const shifts = [];
    let overflow = 0;
    let photos = 0;
    let violations = 0;
    for (const width of WIDTHS) {
      if (width !== WIDTHS[0]) await page.setViewportSize({ width, height: 900 });
      await page.evaluate(settle);
      const seen = await page.evaluate(inspect);
      if (!meta) {
        meta = await page.evaluate(readMeta);
        // After a redirect this is the page it led to, which has a turn of its own.
        if (!route.redirect) metaFaults = await metaProblems(meta, server.url);
        metaFaults.forEach((text) => fail(`metadata: ${text}`));
      }
      shifts.push(seen.shift);
      overflow = Math.max(overflow, seen.overflow);
      photos = Math.max(photos, seen.images);
      if (seen.overflow > 0) fail(`${seen.overflow} px overflow at ${width}`);
      if (seen.shift > (width < 768 ? 0 : 0.001)) fail(`layout shift ${seen.shift.toFixed(5)} at ${width}`);
      for (const src of seen.noAlt) fail(`no alt at ${width}: ${src}`);
      for (const src of seen.broken) fail(`photo did not load at ${width}: ${src}`);
      if (AXE_WIDTHS.includes(width)) {
        // Legacy mode only skips frames of other sites, of which there are none, and saves opening a tab each time.
        const found = (await new AxeBuilder({ page }).setLegacyMode(true).analyze()).violations;
        violations += found.length;
        for (const v of found) fail(`axe at ${width}: ${v.id} on ${v.nodes.map((n) => n.target).join(", ")}`);
      }
    }
    if (LINGER.delete(route.path)) await page.waitForTimeout(LINGER_MS);
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    results.push({ route: nameOf(route), path: route.path, redirect: route.redirect, status, overflow, photos, shifts, violations, js, title: meta.titles[0], description: meta.description[0], image: meta.ogImage[0], failed: Boolean(route.failed) });
    const cls = shifts.map((s) => (s ? s.toFixed(4) : "0")).join("/");
    console.log(`${nameOf(route).padEnd(52)}${String(status).padEnd(8)}${String(Math.max(0, overflow)).padEnd(10)}${String(photos).padEnd(8)}${cls.padEnd(24)}${String(violations).padEnd(5)}${(metaFaults.length ? "FAIL" : "ok").padEnd(6)}${`${kb(js)} KB`.padEnd(8)}${((Date.now() - last) / 1000).toFixed(1)}${route.failed ? "  <- FAIL" : ""}`);
    last = Date.now();
  }
  // One address, one title and one description.
  for (const key of ["title", "description"]) {
    const seen = new Map();
    for (const result of results.filter((r) => !r.redirect)) {
      const page = result.path.split("?")[0];
      const other = seen.get(result[key]);
      if (other && other !== page) failures.push(`${page} and ${other} have the same ${key}`);
      seen.set(result[key], page);
    }
  }
  await context.close();

  for (const path of only ? [] : ["/", "/products/mira"]) {
    // A new context has an empty cache.
    const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const cold = await phone.newPage();
    const cdp = await phone.newCDPSession(cold);
    const types = new Map();
    const bytes = {};
    let total = 0;
    await cdp.send("Network.enable");
    cdp.on("Network.responseReceived", ({ requestId, type }) => types.set(requestId, type));
    cdp.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => {
      const type = types.get(requestId) ?? "Other";
      bytes[type] = (bytes[type] ?? 0) + encodedDataLength;
      total += encodedDataLength;
    });
    await cold.goto(server.url + path, { waitUntil: "networkidle" });
    transfers.push({ path, kb: kb(total), byType: Object.fromEntries(Object.entries(bytes).map(([type, size]) => [type, kb(size)])) });
    await phone.close();
  }
} finally {
  await browser?.close();
  server.stop();
}
for (const { path, kb: size, byType } of transfers) {
  console.log(`Cold load of ${path} at 390 x 844 @2x, not scrolled: ${size} KB (${Object.entries(byType).map(([type, n]) => `${type} ${n}`).join(", ")})`);
}
const lengths = (key) => Math.max(...results.map((r) => r[key]?.length ?? 0));
console.log(`Ignored: ${cssPreloads} warning(s) about style sheets that Next preloads for the next page.`);
console.log(`Longest title ${lengths("title")}, longest description ${lengths("description")} characters.`);
mkdirSync("test-results", { recursive: true });
writeFileSync("test-results/sweep.json", JSON.stringify({ results, transfers, failures }, null, 2));
console.log(`${results.length} routes at ${WIDTHS.length} widths in ${Math.round((Date.now() - started) / 1000)} s. ${failures.length ? `${failures.length} failure(s):\n  ${failures.join("\n  ")}` : "All clean."}`);
process.exitCode = failures.length ? 1 : 0;
