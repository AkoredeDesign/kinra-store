// npm run verify:prod -- [path ...]
// After a merge: checks the deployed site at BASE_URL (default: SITE_URL in
// src/lib/site-url.ts) on / and the paths given: status 200, noindex header
// and meta, concept notice, canonical, axe, horizontal overflow. Also
// robots.txt and that an unknown address is a real 404.
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";
import { CONCEPT_NOTICE } from "../src/lib/site.ts";
import { SITE_URL } from "../src/lib/site-url.ts";

const base = (process.env.BASE_URL || SITE_URL).replace(/\/+$/, "");
const paths = [...new Set(["/", ...process.argv.slice(2)])];
let failures = 0;
function check(name, pass, detail = "") {
  if (!pass) failures += 1;
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${!pass && detail ? `  (${detail})` : ""}`);
}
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
  const missing = await get("/no-such-page");
  check("unknown address is a 404", missing.status === 404, `status ${missing.status}`);

  browser = await chromium.launch({ channel: "chrome" });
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
      // Not clientWidth: that counts the reserved scrollbar room and would hide 15 px.
      const overflow = await page.evaluate(() => Math.floor(document.documentElement.scrollWidth - document.body.getBoundingClientRect().width));
      check(`${path} no overflow at ${width}`, overflow <= 0, `${overflow} px`);
      if (width === 390 || width === 1440) {
        const { violations } = await new AxeBuilder({ page }).analyze();
        check(`${path} axe at ${width}`, violations.length === 0, violations.map((v) => v.id).join(", "));
      }
    }
    await context.close();
  }
} catch (error) {
  check(`${base} reachable`, false, error.cause?.code ?? error.message);
} finally {
  await browser?.close();
}
console.log(failures ? `${failures} check(s) failed.` : "All checks passed.");
process.exitCode = failures ? 1 : 0;
