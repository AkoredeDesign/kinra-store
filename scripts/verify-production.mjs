// npm run verify:prod -- [path ...]
// After a merge: checks the deployed site at BASE_URL (default: SITE_URL in
// src/lib/site-url.ts) on / and the paths given: status 200, noindex header
// and meta, concept notice, canonical, axe, horizontal overflow. Also
// robots.txt, the pages in PAGES (200 and noindex), unknown addresses (a real
// 404), one image of each kind, overflow on a phone on /products/mira and on
// /cart and /checkout with pieces in the bag, that the confirmation without an
// order leads to the home page, that the home page ends with its footer, that
// every internal link in its header and footer answers 200, that the pages in
// AI_PAGES say so, and overflow on a phone on /about and /faq. The icons, the
// manifest and the default share card (200 and the right type), the share image
// of the home page, and that the home page logs nothing to the console and has
// no failed request.
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";
import { CONCEPT_NOTICE } from "../src/lib/site.ts";
import { SITE_URL } from "../src/lib/site-url.ts";
import { sampleStorage } from "./lib/sample-storage.mjs";

const base = (process.env.BASE_URL || SITE_URL).replace(/\/+$/, "");
const paths = [...new Set(["/", ...process.argv.slice(2)])];
const PAGES = [
  "/",
  "/collections",
  "/collections/leggings",
  "/collections/leggings?activity=run",
  "/products/mira",
  "/products/vesna?colour=graphite",
  "/cart",
  "/favourites",
  "/search?q=leg",
  "/checkout",
  "/about",
  "/size-guide",
  "/care",
  "/shipping-and-returns",
  "/faq",
  "/contact",
  "/privacy",
  "/terms",
];
/** These must say that the images were generated with AI. */
const AI_PAGES = ["/about", "/faq", "/terms"];
const MISSING = ["/no-such-page", "/collections/nope", "/products/nope"];
/** Name, the page that shows it, and what its address looks like there. */
const IMAGES = [
  ["hero image", "/", /\/hero\/desktop-\d+\.webp/],
  ["product image", "/products/mira", /\/products\/[\w/-]+\.webp/],
  ["collection cover", "/", /\/collections\/[\w/-]+\.webp/],
];
/** The address and its content type. */
const FILES = [
  ["/favicon.ico", /^image\/(x-icon|vnd\.microsoft\.icon)/],
  ["/icon.svg", /^image\/svg\+xml/],
  ["/icon-32.png", /^image\/png/],
  ["/apple-touch-icon.png", /^image\/png/],
  ["/icon-192.png", /^image\/png/],
  ["/icon-512.png", /^image\/png/],
  ["/manifest.webmanifest", /^application\/(manifest\+)?json/],
  ["/og/default.jpg", /^image\/jpeg/],
];
let failures = 0;
function check(name, pass, detail = "") {
  if (!pass) failures += 1;
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${!pass && detail ? `  (${detail})` : ""}`);
}
// Not clientWidth: that counts the reserved scrollbar room and would hide 15 px.
const overflowOf = (page) => page.evaluate(() => Math.floor(document.documentElement.scrollWidth - document.body.getBoundingClientRect().width));
async function get(path) {
  const res = await fetch(base + path, { redirect: "manual" });
  return { status: res.status, robots: res.headers.get("x-robots-tag") ?? "", text: await res.text() };
}

console.log(`Checking ${base}`);
let browser;
try {
  const robots = await get("/robots.txt");
  const crawlable = /^User-Agent: \*\s*$/im.test(robots.text) && /^Allow: \/\s*$/im.test(robots.text) && !/^Disallow:\s*\S/im.test(robots.text);
  check("robots.txt allows crawling", robots.status === 200 && crawlable, `status ${robots.status}`);
  for (const path of MISSING) {
    const { status } = await get(path);
    check(`${path} is a 404`, status === 404, `status ${status}`);
  }
  for (const path of PAGES.filter((p) => !paths.includes(p))) {
    const res = await get(path);
    check(`${path} 200`, res.status === 200, `status ${res.status}`);
    check(`${path} noindex header`, /noindex/.test(res.robots), res.robots || "missing");
    check(`${path} noindex meta`, /<meta name="robots" content="[^"]*noindex/.test(res.text));
  }
  for (const path of AI_PAGES) check(`${path} says "generated with AI"`, (await get(path)).text.includes("generated with AI"));
  for (const [name, path, address] of IMAGES) {
    const src = address.exec((await get(path)).text)?.[0];
    const res = src && (await fetch(base + src));
    const type = res ? res.headers.get("content-type") ?? "" : "";
    check(`${name} ${src ?? ""}`, res?.status === 200 && type.startsWith("image/"), res ? `status ${res.status}, ${type}` : `not found on ${path}`);
  }

  for (const [path, expected] of FILES) {
    const res = await fetch(base + path, { redirect: "manual" });
    const type = res.headers.get("content-type") ?? "";
    check(`${path} 200, ${type || "no type"}`, res.status === 200 && expected.test(type), `status ${res.status}`);
  }
  const home = (await get("/")).text;
  for (const tag of ['property="og:image"', 'name="twitter:image"']) {
    const address = new RegExp(`<meta ${tag} content="([^"]*)"`).exec(home)?.[1] ?? "";
    check(`/ ${tag} is on ${SITE_URL}`, address.startsWith(`${SITE_URL}/`), address || "missing");
    const res = address && (await fetch(address));
    check(`/ ${tag} ${address} 200`, res && res.status === 200 && res.headers.get("content-type")?.startsWith("image/"), res ? `status ${res.status}` : "missing");
  }

  browser = await chromium.launch({ channel: "chrome" });
  const quiet = await browser.newPage();
  const said = [];
  quiet.on("console", (m) => ["error", "warning"].includes(m.type()) && said.push(`${m.text()} ${m.location().url}`));
  quiet.on("response", (r) => r.status() >= 400 && said.push(`${r.status()} ${r.url()}`));
  await quiet.goto(`${base}/`, { waitUntil: "networkidle" });
  // Some warnings come seconds after the load.
  await quiet.waitForTimeout(5000);
  check("/ no console errors or warnings and no failed request", said.length === 0, said.join(" | "));
  await quiet.close();
  for (const path of paths) {
    const res = await get(path);
    check(`${path} 200`, res.status === 200, `status ${res.status}`);
    if (res.status !== 200) continue;
    check(`${path} noindex header`, /noindex/.test(res.robots), res.robots || "missing");
    check(`${path} noindex meta`, /<meta name="robots" content="[^"]*noindex/.test(res.text));
    check(`${path} concept notice`, res.text.includes(CONCEPT_NOTICE));
    const canonical = /<link rel="canonical" href="([^"]*)"/.exec(res.text)?.[1] ?? "missing";
    check(`${path} canonical`, canonical.replace(/\/$/, "") === (SITE_URL + path).replace(/\/$/, ""), canonical);

    const context = await browser.newContext();
    const page = await context.newPage();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base + path, { waitUntil: "networkidle" });
      const overflow = await overflowOf(page);
      check(`${path} no overflow at ${width}`, overflow <= 0, `${overflow} px`);
      if (width === 390 || width === 1440) {
        const { violations } = await new AxeBuilder({ page }).analyze();
        check(`${path} axe at ${width}`, violations.length === 0, violations.map((v) => v.id).join(", "));
      }
    }
    await context.close();
  }

  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  for (const path of ["/products/mira", "/about", "/faq"].filter((p) => !paths.includes(p))) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    const overflow = await overflowOf(page);
    check(`${path} no overflow at 390`, overflow <= 0, `${overflow} px`);
  }
  await page.goto(`${base}/`);
  const links = await page.locator("header a[href^='/'], footer a[href^='/']").evaluateAll((nodes) => [...new Set(nodes.map((n) => n.getAttribute("href")))]);
  check("/ has links in its header and footer", links.length >= 14, `${links.length} found`);
  for (const path of links) {
    const { status } = await get(path);
    check(`header or footer link ${path} 200`, status === 200, `status ${status}`);
  }
  await page.goto(`${base}/checkout/confirmation`);
  const redirected = await page.waitForURL(`${base}/`, { timeout: 15_000 }).then(() => true, () => false);
  check("/checkout/confirmation without an order leads to /", redirected, page.url());
  // Only in the storage of this browser, which is thrown away.
  const shopper = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await shopper.addInitScript(...sampleStorage);
  for (const [path, sign] of [["/cart", "Summary"], ["/checkout", "Contact"]]) {
    await shopper.goto(base + path, { waitUntil: "networkidle" });
    const filled = await shopper.getByRole("heading", { name: sign, exact: true }).waitFor({ timeout: 15_000 }).then(() => true, () => false);
    check(`${path} shows the pieces in the bag`, filled);
    const overflow = await overflowOf(shopper);
    check(`${path} no overflow at 390`, overflow <= 0, `${overflow} px`);
  }
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${base}/`, { waitUntil: "networkidle" });
    const { left, below } = await page.evaluate(async () => {
      scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((done) => setTimeout(done, 500));
      const total = document.documentElement.scrollHeight;
      return { left: total - scrollY - innerHeight, below: total - scrollY - document.querySelector("footer").getBoundingClientRect().bottom };
    });
    check(`/ ends with the footer at ${width}`, Math.abs(left) <= 1 && Math.abs(below) <= 1, `${left} px left to scroll, ${below} px below the footer`);
  }
} catch (error) {
  check(`${base} reachable`, false, error.cause?.code ?? error.message);
} finally {
  await browser?.close();
}
console.log(failures ? `${failures} check(s) failed.` : "All checks passed.");
process.exitCode = failures ? 1 : 0;
