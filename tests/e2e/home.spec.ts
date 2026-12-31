import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import sharp from "sharp";
import { collections } from "../../src/data/collections";
import { products } from "../../src/data/products";
import { reviews, REVIEWS_LABEL } from "../../src/data/reviews";
import { CONCEPT_NOTICE } from "../../src/lib/site";
import { SITE_URL } from "../../src/lib/site-url";

test.describe("home", { tag: "@smoke" }, () => {
  test("loads with the headline and the concept notice", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: "Move beautifully." })).toBeVisible();
    await expect(page.getByText(CONCEPT_NOTICE)).toBeVisible();
  });

  test("noindex in the meta tag and the header, and robots.txt lets crawlers see it", async ({ page, request }) => {
    const response = await page.goto("/");
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/^User-Agent: \*\s*$/im);
    expect(robots).toMatch(/^Allow: \/\s*$/im);
    expect(robots).not.toMatch(/^Disallow:\s*\S/im);
  });

  test("canonical and og:url use the site address", async ({ page }) => {
    await page.goto("/");
    const address = new RegExp(`^${SITE_URL.replaceAll(".", "\\.")}/?$`);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", address);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", address);
  });

  for (const width of [390, 1440]) {
    test(`axe finds nothing at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => v.id)).toEqual([]);
    });
  }

  for (const width of [320, 390, 768, 1440]) {
    test(`no horizontal overflow at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const overflow = await page.evaluate(() => Math.floor(document.documentElement.scrollWidth - document.body.getBoundingClientRect().width));
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

const phone = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };
const main = (page: Page) => page.getByRole("main");
const hrefs = (links: Locator) => links.evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href")));

async function openHome(page: Page, size = desktop) {
  await page.setViewportSize(size);
  await page.goto("/");
}

/** Half a screen at a time to the end, so that every reveal has played. */
async function scrollThrough(page: Page) {
  const { total, step } = await page.evaluate(() => ({ total: document.documentElement.scrollHeight, step: innerHeight / 2 }));
  for (let y = 0; y <= total; y += step) {
    await page.evaluate((top) => scrollTo(0, top), y);
    await page.waitForTimeout(80);
  }
}

async function expectNoViolations(page: Page) {
  // All but the band, which never ends.
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => null))));
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
}

function luminance([r, g, b]: number[]): number {
  const [x, y, z] = [r!, g!, b!].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * x! + 0.7152 * y! + 0.0722 * z!;
}

/**
 * The contrast of each text or icon with the worst single pixel really drawn
 * behind it: the text is made transparent and its place photographed.
 */
async function worstContrast(page: Page, targets: Locator): Promise<{ text: string; ratio: number }[]> {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))));
  const items = await targets.evaluateAll((nodes) =>
    nodes.map((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const box = range.getBoundingClientRect();
      // Bodoni's letter box starts 1.125em above the baseline, its tallest letters at 0.77em.
      const empty = node.tagName === "H1" ? 0.3 * Number.parseFloat(getComputedStyle(node).fontSize) : 0;
      const { x, width } = box;
      const [y, height] = [box.y + empty, box.height - empty];
      return { text: node.textContent || node.getAttribute("aria-label") || "", color: getComputedStyle(node).color, clip: { x, y, width, height } };
    }),
  );
  // The buttons are no background: only the tall letter boxes of the headline reach them.
  const hide = "* { color: transparent !important; border-color: transparent !important; transition: none !important; } [data-hero-panel] a[href='/collections'] { visibility: hidden; }";
  const style = await page.addStyleTag({ content: hide });
  const shot = await page.screenshot();
  await style.evaluate((node) => (node as Element).remove());
  return Promise.all(
    items
      .filter(({ clip }) => clip.width > 0)
      .map(async ({ text, color, clip }) => {
        const area = { left: Math.floor(clip.x), top: Math.floor(clip.y), width: Math.ceil(clip.width), height: Math.ceil(clip.height) };
        const pixels = await sharp(shot).extract(area).removeAlpha().raw().toBuffer();
        const ink = luminance(color.match(/\d+/g)!.map(Number));
        let ratio = 21;
        for (let i = 0; i < pixels.length; i += 3) {
          const behind = luminance([pixels[i]!, pixels[i + 1]!, pixels[i + 2]!]);
          ratio = Math.min(ratio, (Math.max(ink, behind) + 0.05) / (Math.min(ink, behind) + 0.05));
        }
        return { text, ratio };
      }),
  );
}

test("one h1, and the hero links", async ({ page }) => {
  for (const size of [desktop, phone]) {
    await openHome(page, size);
    await expect(page.locator("h1")).toHaveCount(1);
    const hero = page.locator("[data-hero-panel]");
    expect(await hrefs(hero.getByRole("link"))).toEqual(["/collections", "/collections/sets", ...["run", "studio", "train", "rest"].map((a) => `/collections?activity=${a}`)]);
    for (const link of await hero.getByRole("link").all()) await expect(link).toBeVisible();
    // Beside the text on desktop, right below the panel on phones.
    const [panel, chips] = [await hero.boundingBox(), await hero.getByRole("list").boundingBox()];
    expect(chips!.y > panel!.y + panel!.height).toBe(size === phone);
    await expect(hero.getByText("Activewear in four quiet colours.")).toBeVisible();
  }
  await openHome(page, { width: 320, height: 640 });
  await expect(page.getByText("Activewear in four quiet colours.")).toBeHidden();
});

test("the hero image is opaque from the start, preloaded, and the LCP", async ({ page }) => {
  for (const [size, file] of [[desktop, "desktop"], [phone, "mobile"]] as const) {
    const loaded: string[] = [];
    page.on("request", (r) => r.url().includes("/hero/") && loaded.push(r.url()));
    await page.setViewportSize(size);
    await page.goto("/", { waitUntil: "commit" });
    const image = page.locator("[data-hero-panel] img");
    await image.waitFor({ state: "attached" });
    const opacities = await image.evaluate((node) => {
      const values = [];
      for (let at: Element | null = node; at; at = at.parentElement) values.push(getComputedStyle(at).opacity);
      return values;
    });
    expect(new Set(opacities)).toEqual(new Set(["1"]));
    await page.waitForLoadState("networkidle");
    const lcp = await page.evaluate(
      () =>
        new Promise<{ url: string; time: number }>((resolve) => {
          new PerformanceObserver((list) => {
            const last = list.getEntries().at(-1) as PerformanceEntry & { url: string };
            resolve({ url: last.url, time: Math.round(last.startTime) });
          }).observe({ type: "largest-contentful-paint", buffered: true });
        }),
    );
    console.log(`LCP at ${size.width}: ${new URL(lcp.url).pathname}, ${lcp.time} ms (local, no throttling)`);
    expect(lcp.url).toContain(`/hero/${file}-`);
    // One file only: the preload and the picture agree.
    expect(new Set(loaded).size, loaded.join(", ")).toBe(1);
    expect(loaded[0]).toContain(`/hero/${file}-`);
    page.removeAllListeners("request");
  }
});

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("the headline rises once, and shows without the script", async ({ page, browser, baseURL }) => {
    await openHome(page);
    const h1 = page.locator("h1");
    await expect(h1).toHaveText("Move beautifully.");
    await expect(h1).toHaveAttribute("data-reveal", "done");
    await expect(h1).toHaveCSS("opacity", "1");

    const noScript = await browser.newContext({ javaScriptEnabled: false });
    const plain = await noScript.newPage();
    await plain.goto(baseURL!);
    await expect(plain.locator("h1")).toHaveCSS("opacity", "1", { timeout: 1000 });
    await noScript.close();

    // Scripting is on but no script file arrives: the headline still rises, and
    // the failsafe shows the headings further down and moves nothing.
    await page.route("**/*.js*", (route) => route.abort());
    await page.goto("/", { waitUntil: "commit" });
    const next = page.locator("#collections-title");
    await next.waitFor({ state: "attached" });
    const before = await next.boundingBox();
    await expect(next).toHaveCSS("opacity", "0");
    await expect(h1).toHaveAttribute("data-reveal", "shown");
    await expect(next).toHaveCSS("opacity", "1", { timeout: 5000 });
    expect((await next.boundingBox())!.height).toBe(before!.height);

    // Not even the fonts: the failsafe shows the headline.
    await page.route("**/*.woff2*", () => undefined);
    await page.goto("/", { waitUntil: "commit" });
    await h1.waitFor({ state: "attached" });
    await expect(h1).toHaveCSS("opacity", "0");
    await expect(h1).toHaveCSS("opacity", "1", { timeout: 5000 });
    await expect(h1.locator("span span").first()).toHaveCSS("transform", /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  });
});

test("collections, activities, colours", async ({ page }) => {
  await openHome(page);
  const list = (name: string) => main(page).getByRole("list", { name, exact: true });
  const tiles = list("Collections").getByRole("link");
  expect(await hrefs(tiles)).toEqual(collections.map((c) => `/collections/${c.slug}`));
  for (const [i, { name }] of collections.entries()) await expect(tiles.nth(i)).toContainText(new RegExp(`^${name}3 pieces`));

  const activities = ["run", "studio", "train"] as const;
  const cards = list("Activities").getByRole("link");
  expect(await hrefs(cards)).toEqual(activities.map((a) => `/collections?activity=${a}`));
  for (const [i, activity] of activities.entries()) {
    const count = products.filter((p) => p.activities.includes(activity)).length;
    await expect(cards.nth(i)).toContainText(`${count} pieces`);
  }

  expect(await hrefs(list("Colours").getByRole("link"))).toEqual(["black", "ivory", "champagne", "graphite"].map((c) => `/collections?colour=${c}`));
});

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("the detail story changes with the scroll on desktop", async ({ page }) => {
    await openHome(page);
    const story = page.getByRole("region", { name: "Details, up close." });
    const items = story.getByRole("listitem");
    const active = () => items.evaluateAll((nodes) => nodes.findIndex((n) => n.getAttribute("data-active") === "true"));
    await expect(items).toHaveText(["Waistband: smooth and wide, it sits flat.", "Seams: clean and flat.", "Rib knit: a fine vertical rib."]);
    const top = await story.evaluate((node) => node.getBoundingClientRect().top + scrollY);
    const photos = items.locator("> div");
    await expect(photos.first()).toHaveCSS("opacity", "1");
    for (const [screens, index] of [[0, 0], [1, 1], [1.9, 2], [0.1, 0]] as const) {
      await page.evaluate((y) => scrollTo(0, y), top + screens * desktop.height);
      await expect.poll(active).toBe(index);
      await expect(photos.nth(index)).toHaveCSS("opacity", "1");
      // The stage stays where it is.
      expect(Math.round((await story.locator("> div").boundingBox())!.y)).toBe(0);
      await expect(photos.nth(index)).toBeInViewport({ ratio: 1 });
    }
  });

  test("the detail story on a phone: a pinned stage below the header, one photo and caption at a time", async ({ browser }) => {
    test.setTimeout(60_000);
    for (const size of [phone, { width: 320, height: 640 }]) {
      const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true, reducedMotion: "no-preference" });
      const touch = await context.newPage();
      await touch.addInitScript(() => {
        const store = window as unknown as { shifted: number };
        store.shifted = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & { value: number })[]) store.shifted += entry.value;
        }).observe({ type: "layout-shift", buffered: true });
      });
      await touch.goto("/");
      await touch.evaluate(() => document.fonts.ready);
      const story = touch.getByRole("region", { name: "Details, up close." });
      const stage = story.locator("> div");
      const items = story.getByRole("listitem");
      const [photos, captions] = [items.locator("> div"), items.locator("> p")];
      const bar = story.locator("span[aria-hidden] > span");
      const active = () => items.evaluateAll((nodes) => nodes.map((n) => n.getAttribute("data-active")).join());
      const header = (await touch.getByRole("banner").boundingBox())!;
      const { top, pinned } = await story.evaluate((node) => {
        const inner = node.firstElementChild!;
        const start = node.getBoundingClientRect().top + scrollY - Number.parseFloat(getComputedStyle(inner).top);
        return { top: start, pinned: node.clientHeight - inner.clientHeight };
      });

      // Never an empty frame, also before the stage is reached.
      await touch.evaluate((y) => scrollTo(0, y), top - size.height / 2);
      const opacities = await photos.first().locator("img").evaluate((node) => {
        const values = [];
        for (let at: Element | null = node; at; at = at.parentElement) values.push(getComputedStyle(at).opacity);
        return values;
      });
      expect(new Set(opacities)).toEqual(new Set(["1"]));

      const widths: number[] = [];
      for (const [progress, index] of [[0.05, 0], [0.5, 1], [0.95, 2]] as const) {
        await touch.evaluate((y) => scrollTo(0, y), top + progress * pinned);
        await expect.poll(active).toBe([0, 1, 2].map((i) => String(i === index)).join());
        await expect(photos.nth(index)).toHaveCSS("opacity", "1");
        for (const i of [0, 1, 2]) await expect(captions.nth(i)).toHaveCSS("opacity", i === index ? "1" : "0");
        await expect(captions.nth(index)).toHaveCSS("transform", "none");
        const box = (await stage.boundingBox())!;
        expect(Math.abs(box.y - header.y - header.height - 12)).toBeLessThan(1);
        expect(box.y + box.height).toBeLessThanOrEqual(size.height);
        // Everything in the stage is inside it.
        for (const part of [story.getByRole("heading"), photos.nth(index), captions.nth(index), bar.locator("xpath=..")]) {
          const inner = (await part.boundingBox())!;
          expect(inner.y).toBeGreaterThanOrEqual(box.y);
          expect(inner.y + inner.height).toBeLessThanOrEqual(box.y + box.height + 0.5);
        }
        widths.push((await bar.boundingBox())!.width);
      }
      expect(widths[1]).toBeGreaterThan(widths[0]!);
      expect(widths[2]).toBeGreaterThan(widths[1]!);
      if (size === phone) {
        const frame = (await photos.first().boundingBox())!;
        expect(frame.width / frame.height).toBeCloseTo(0.8, 1);
        const lines = await story.getByRole("heading").evaluate((node) => node.getBoundingClientRect().height / Number.parseFloat(getComputedStyle(node).lineHeight));
        expect(Math.round(lines)).toBe(1);
      }
      expect(await overflowOf(touch), `overflow at ${size.width}`).toBeLessThanOrEqual(0);
      await expectNoViolations(touch);
      expect(await touch.evaluate(() => (window as unknown as { shifted: number }).shifted)).toBe(0);
      await context.close();
    }
  });
});

test("the detail story stacks under reduced motion, also on phones", async ({ page }) => {
  await openHome(page, phone);
  const photos = page.getByRole("region", { name: "Details, up close." }).locator("li > div");
  const boxes = await Promise.all([0, 1, 2].map((i) => photos.nth(i).boundingBox()));
  expect(boxes[1]!.y).toBeGreaterThan(boxes[0]!.y + boxes[0]!.height);
  expect(boxes[2]!.y).toBeGreaterThan(boxes[1]!.y + boxes[1]!.height);
  for (const photo of await photos.all()) await expect(photo).toHaveCSS("opacity", "1");
});

for (const size of [phone, desktop]) {
  test(`the activity cards and detail captions are readable at ${size.width}`, async ({ page }) => {
    await openHome(page, size);
    await scrollThrough(page);
    await page.waitForLoadState("networkidle");
    const cards = main(page).getByRole("list", { name: "Activities", exact: true }).getByRole("link");
    const captions = page.getByRole("region", { name: "Details, up close." }).locator("li > p");
    const results = [];
    for (const target of [...(await cards.all()), ...(await captions.all())]) {
      await target.evaluate((node) => node.scrollIntoView({ block: "center" }));
      const photo = target.locator("img");
      if (await photo.count()) await expect.poll(() => photo.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
      await page.waitForTimeout(500);
      // On a card: the pill and the name.
      results.push(...(await worstContrast(page, (await photo.count()) ? target.locator("span > span") : target)));
    }
    console.log(`${size.width}: ${results.map(({ text, ratio }) => `${text} ${ratio.toFixed(1)}`).join(" | ")}`);
    expect(results).toHaveLength(9);
    for (const { text, ratio } of results) expect(ratio, text).toBeGreaterThanOrEqual(4.5);
  });
}

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("the stage shows three different photos", async ({ page }) => {
    await openHome(page);
    const story = page.getByRole("region", { name: "Details, up close." });
    const photos = story.locator("li > div");
    const top = await story.evaluate((node) => node.getBoundingClientRect().top + scrollY);
    const seen: Buffer[] = [];
    for (const [index, screens] of [0, 1, 1.9].entries()) {
      await page.evaluate((y) => scrollTo(0, y), top + screens * desktop.height);
      await expect(story.locator("li").nth(index)).toHaveAttribute("data-active", "true");
      await expect(photos.nth(index)).toHaveCSS("opacity", "1");
      await expect.poll(() => photos.nth(index).locator("img").evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
      const box = (await photos.nth(index).boundingBox())!;
      seen.push(await sharp(await page.screenshot({ clip: box })).resize(60, 40, { fit: "fill" }).removeAlpha().raw().toBuffer());
    }
    for (const [a, b] of [[0, 1], [1, 2], [0, 2]] as const) {
      const difference = seen[a]!.reduce((sum, value, i) => sum + Math.abs(value - seen[b]![i]!), 0) / seen[a]!.length;
      console.log(`photo ${a + 1} and ${b + 1}: mean difference ${difference.toFixed(0)} of 255`);
      expect(difference).toBeGreaterThan(15);
    }
  });
});

const EDIT = ["mira", "linea", "ione", "noor", "thalia", "vesna"];
const edit = (page: Page) => page.getByRole("region", { name: "The Edit" });

test("The Edit: six cards after the hero, each a link with the bag button beside it", async ({ page }) => {
  await openHome(page);
  await expect(edit(page).getByRole("link", { name: "Shop all" })).toHaveAttribute("href", "/collections");
  await expect(edit(page).getByText("A short selection from each collection.")).toBeVisible();
  const cards = edit(page).getByRole("list", { name: "The Edit" }).getByRole("listitem");
  await expect(cards).toHaveCount(6);
  expect(await hrefs(cards.getByRole("link"))).toEqual(EDIT.map((slug) => `/products/${slug}`));
  for (const [i, slug] of EDIT.entries()) {
    const { name, price } = products.find((p) => p.slug === slug)!;
    await expect(cards.nth(i).getByRole("link")).toHaveText(`${name}$${price}`);
    await expect(cards.nth(i).getByRole("button", { name: `Quick add: ${name}` })).toHaveCount(1);
  }
  await expect(page.locator("a button, button a")).toHaveCount(0);
  const [end, start] = [await edit(page).boundingBox(), await page.getByRole("region", { name: "Shop by collection" }).boundingBox()];
  expect(end!.y + end!.height).toBeLessThan(start!.y);
});

const band = (page: Page) => page.locator("[data-band]");
const overflowOf = (page: Page) => page.evaluate(() => Math.floor(document.documentElement.scrollWidth - document.body.getBoundingClientRect().width));

test("the sections in order, all with the same space between them", async ({ page }) => {
  const names = ["Move beautifully.", "The Edit", "Shop by collection", "band", "Shop by activity", "Details, up close.", "Four quiet colours.", "What customers say", "Move beautifully."];
  for (const [width, height, space] of [[320, 640, 96], [390, 844, 96], [768, 1024, 96], [1440, 900, 160]] as const) {
    await openHome(page, { width, height });
    await page.evaluate(() => document.fonts.ready);
    const parts = await band(page).evaluate((node) =>
      [...node.parentElement!.children].map((part) => {
        const { top, bottom } = part.getBoundingClientRect();
        return { name: part === node ? "band" : part.querySelector("h1, h2")?.textContent, top, bottom };
      }),
    );
    expect(parts.map((part) => part.name)).toEqual(names);
    const gaps = parts.slice(1).map((part, i) => Math.round(part.top - parts[i]!.bottom));
    const [title, panel] = [(await page.locator("#edit-title").boundingBox())!, (await page.locator("[data-hero-panel]").boundingBox())!];
    console.log(`${width}: hero section to "The Edit" ${Math.round(title.y - parts[0]!.bottom)} px (from its panel ${Math.round(title.y - panel.y - panel.height)}), collections to band ${gaps[2]}, band to activities ${gaps[3]}`);
    expect(gaps, `spaces at ${width}`).toEqual(gaps.map(() => space));
    expect(Math.abs(title.y - parts[0]!.bottom - space)).toBeLessThanOrEqual(1);
  }
});

test("the band: the full width of the page, still and centred without motion", async ({ page }) => {
  for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1440, 900]] as const) {
    await openHome(page, { width, height });
    await expect(band(page)).toHaveAttribute("aria-hidden", "true");
    const row = await band(page).boundingBox();
    expect(row!.x).toBe(0);
    expect(row!.width).toBe(await page.evaluate(() => document.body.getBoundingClientRect().width));
    const copies = band(page).locator("> div");
    await expect(copies.first()).toHaveCSS("animation-name", "none");
    await expect(copies.nth(1)).toBeHidden();
    const words = (await copies.first().locator("> span").first().boundingBox())!;
    expect(Math.abs(words.x + words.width / 2 - row!.x - row!.width / 2)).toBeLessThan(1.5);
    expect(await overflowOf(page), `overflow at ${width}`).toBeLessThanOrEqual(0);
  }
});

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("the band slides to the left by itself, fills the width, and stops under the pointer", async ({ page }) => {
    await page.addInitScript(() => {
      const store = window as unknown as { shifted: number };
      store.shifted = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number })[]) store.shifted += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1440, 900], [2560, 1200]] as const) {
      await openHome(page, { width, height });
      await page.evaluate(() => document.fonts.ready);
      await band(page).evaluate((node) => scrollTo(0, node.getBoundingClientRect().top + scrollY - innerHeight / 2));
      const copies = band(page).locator("> div");
      await expect(copies).toHaveCount(2);
      await expect(copies.nth(1)).toHaveAttribute("aria-hidden", "true");
      const state = () =>
        copies.evaluateAll((nodes) => nodes.map((n) => ({ x: n.getBoundingClientRect().x, width: n.getBoundingClientRect().width, duration: n.getAnimations()[0]?.effect?.getTiming().duration })));
      const before = await state();
      expect(before.map((c) => c.duration)).toEqual([40000, 40000]);
      await page.waitForTimeout(500);
      const after = await state();
      for (const i of [0, 1]) expect(after[i]!.x).toBeLessThan(before[i]!.x);
      // One copy is never narrower than the band, and the other follows without a gap.
      expect(after[0]!.width).toBeGreaterThanOrEqual((await band(page).boundingBox())!.width - 1);
      expect(Math.abs(after[1]!.x - after[0]!.x - after[0]!.width)).toBeLessThan(1);
      expect(await overflowOf(page), `overflow at ${width}`).toBeLessThanOrEqual(0);
      expect(await page.evaluate(() => (window as unknown as { shifted: number }).shifted), `layout shift at ${width}`).toBe(0);
    }
    await expect(band(page).locator("> div").first()).toHaveCSS("animation-play-state", "running");
    await band(page).hover();
    await expect(band(page).locator("> div").first()).toHaveCSS("animation-play-state", "paused");
  });
});

for (const width of [320, 390]) {
  test(`The Edit on a phone ${width} wide: the bag button is inside the glass panel, beside the whole name`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
    const touch = await context.newPage();
    await touch.goto("/");
    await touch.evaluate(() => document.fonts.ready);
    const cards = edit(touch).getByRole("listitem");
    const scroller = edit(touch).getByRole("list").locator("xpath=..");
    for (const i of EDIT.keys()) {
      await scroller.evaluate((node, to) => node.scrollTo({ left: to * 10000, behavior: "instant" }), 0);
      const step = await cards.evaluateAll((nodes) => (nodes[1] as HTMLElement).offsetLeft - (nodes[0] as HTMLElement).offsetLeft);
      await scroller.evaluate((node, to) => node.scrollTo({ left: to, behavior: "instant" }), i * step);
      await expect(cards.nth(i)).toHaveAttribute("data-active", "true");
      const panel = (await cards.nth(i).locator("a > span").nth(1).boundingBox())!;
      const button = (await cards.nth(i).getByRole("button", { name: /^Quick add/ }).boundingBox())!;
      expect(button.width).toBe(44);
      expect(button.height).toBe(44);
      expect(button.y).toBeGreaterThan(panel.y);
      expect(button.y + button.height).toBeLessThan(panel.y + panel.height);
      expect(panel.x + panel.width - button.x - button.width).toBeCloseTo(12, 0);
      expect(Math.abs(button.y + button.height / 2 - panel.y - panel.height / 2)).toBeLessThan(1);
      const name = await cards.nth(i).locator("a > span").nth(1).locator("> span").first().evaluate((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        const { right, height } = range.getBoundingClientRect();
        return { right, lines: Math.round(height / Number.parseFloat(getComputedStyle(node).lineHeight)), overflow: getComputedStyle(node).textOverflow };
      });
      expect(name.right).toBeLessThanOrEqual(button.x);
      expect(name.lines).toBeLessThanOrEqual(2);
      expect(name.overflow).toBe("clip");
    }
    await context.close();
  });
}

test("The Edit: the buttons move the active card, which stays at the left edge and largest", async ({ page }) => {
  for (const width of [1440, 1024, 768]) {
    await openHome(page, { width, height: 900 });
    const cards = edit(page).getByRole("list", { name: "The Edit" }).getByRole("listitem");
    const [next, previous] = ["Next piece", "Previous piece"].map((name) => edit(page).getByRole("button", { name }));
    const active = () => cards.evaluateAll((nodes) => nodes.findIndex((n) => n.getAttribute("data-active") === "true"));
    const photo = async (i: number) => (await cards.nth(i).locator("a > span").first().boundingBox())!;
    await cards.first().scrollIntoViewIfNeeded();
    const left = (await photo(0)).x;
    await expect(previous!).toBeDisabled();
    let at = 0;
    while (await next!.isEnabled()) {
      const [a, b] = [await photo(at), await photo(at + 1)];
      expect(a.x).toBeCloseTo(left, 0);
      expect(b.height / a.height).toBeCloseTo(0.86, 2);
      expect(b.y + b.height).toBeCloseTo(a.y + a.height, 0);
      expect(b.x - a.x - a.width).toBeCloseTo(width < 1024 ? 16 : 20, 0);
      await next!.click();
      at += 1;
      expect(await active()).toBe(at);
    }
    // The last card ends the row.
    const end = await photo(5);
    const edge = (await previous!.locator("xpath=..").boundingBox())!;
    expect(Math.abs(end.x + end.width - edge.x - edge.width)).toBeLessThan(1.5);
    await previous!.click();
    expect(await active()).toBe(at - 1);
    await expect(next!).toBeEnabled();
  }
});

test("The Edit: the bag button opens the sizes on its own card, also on a small one", async ({ page }) => {
  await openHome(page);
  const card = edit(page).getByRole("listitem").nth(3);
  const button = card.getByRole("button", { name: /^Quick add: Noor/ });
  await button.click();
  const size = card.getByRole("button", { name: "S", exact: true });
  const [photo, first, bag] = [await card.locator("a > span").first().boundingBox(), await card.getByRole("group").getByRole("button").first().boundingBox(), await button.boundingBox()];
  expect(first!.x).toBeGreaterThanOrEqual(photo!.x);
  expect(first!.y + first!.height).toBeLessThan(bag!.y);
  // The pointer is on it, so it has grown to 1.06.
  expect(bag!.width).toBeGreaterThanOrEqual(44);
  await size.click();
  await expect(page.getByRole("dialog", { name: "Your bag" }).getByRole("listitem")).toContainText("Black / S");
});

test("The Edit on a phone: a swipe moves the active card, and there are no buttons", async ({ page }) => {
  await openHome(page, phone);
  const cards = edit(page).getByRole("listitem");
  await expect(edit(page).getByRole("button", { name: "Next piece" })).toBeHidden();
  const scroller = edit(page).getByRole("list").locator("xpath=..");
  for (const [left, index] of [[300, 1], [100000, 5], [0, 0]] as const) {
    await scroller.evaluate((node, to) => node.scrollTo({ left: to, behavior: "instant" }), left);
    await expect(cards.nth(index)).toHaveAttribute("data-active", "true");
  }
});

test("the glass button on a collection tile is readable", async ({ page }) => {
  await openHome(page);
  await scrollThrough(page);
  const tiles = main(page).getByRole("list", { name: "Collections", exact: true }).getByRole("link");
  for (const tile of await tiles.all()) {
    await tile.evaluate((node) => node.scrollIntoView({ block: "center" }));
    await expect.poll(() => tile.locator("img").evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
    const results = await worstContrast(page, tile.getByText("Shop", { exact: true }));
    expect(results).toHaveLength(1);
    expect(results[0]!.ratio).toBeGreaterThanOrEqual(4.5);
  }
});

test("sample reviews and the closing band", async ({ page }) => {
  await openHome(page);
  const section = page.getByRole("region", { name: "What customers say" });
  await expect(section.getByText(REVIEWS_LABEL)).toBeVisible();
  const cards = section.getByRole("article");
  await expect(cards).toHaveCount(3);
  const links = await hrefs(section.getByRole("link"));
  expect(new Set(links).size).toBe(3);
  for (const [i, href] of links.entries()) {
    const slug = href!.replace("/products/", "");
    await expect(section.getByRole("link").nth(i)).toHaveText(products.find((p) => p.slug === slug)!.name);
    const title = await cards.nth(i).getByRole("heading").textContent();
    expect(reviews[slug]!.find((r) => r.title === title)?.rating).toBe(5);
  }
  const closing = page.getByRole("region", { name: "Move beautifully." });
  await expect(closing.getByRole("heading", { level: 2 })).toHaveText("Move beautifully.");
  await expect(closing.getByRole("link", { name: "Shop all" })).toHaveAttribute("href", "/collections");
});

test("the share image is the hero", async ({ page, request }) => {
  await openHome(page);
  await expect(page).toHaveTitle("Kinra");
  for (const tag of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
    await expect(page.locator(tag)).toHaveAttribute("content", `${SITE_URL}/hero/desktop-1280.webp`);
  }
  expect((await request.get("/hero/desktop-1280.webp")).status()).toBe(200);
});

test("the header is light glass over the hero and solid after it", async ({ page }) => {
  for (const size of [desktop, phone]) {
    await openHome(page, size);
    const header = page.getByRole("banner");
    await expect(header).toHaveAttribute("data-tone", "glass-light");
    await expect(header).toHaveAttribute("data-solid", "false");
    const items = header.locator("a:visible, button:visible");
    for (const { text, ratio } of await worstContrast(page, items)) expect(ratio, `${text} at ${size.width}`).toBeGreaterThanOrEqual(4.5);
    await page.evaluate(() => scrollTo(0, document.querySelector("[data-hero-panel]")!.getBoundingClientRect().bottom));
    await expect(header).toHaveAttribute("data-solid", "true");
  }
});

for (const [width, height] of [[1440, 900], [1920, 1080], [1024, 768], [900, 860], [768, 1024], [768, 900], [667, 375], [390, 844], [390, 664], [320, 640]] as const) {
  test(`the hero text is readable over the photo at ${width}x${height}`, async ({ page }) => {
    await openHome(page, { width, height });
    await expect(page.locator("h1")).toHaveCSS("opacity", "1");
    // The minimum height is taller than a phone on its side.
    if (height < 560) await page.evaluate(() => scrollTo(0, 200));
    await page.waitForLoadState("networkidle");
    const results = await worstContrast(page, page.locator("[data-hero-panel]").locator('h1, p:visible, a[href="/collections/sets"] > span:first-child'));
    console.log(`${width}x${height}: ${results.map(({ text, ratio }) => `${text} ${ratio.toFixed(1)}`).join(" | ")}`);
    expect(results.length).toBeGreaterThanOrEqual(2);
    for (const { text, ratio } of results) expect(ratio, text).toBeGreaterThanOrEqual(4.5);
  });
}

test("no console errors on the way down the page", async ({ page }) => {
  const errors: string[] = [];
  // The favicon arrives in Phase 7.
  page.on("console", (m) => m.type() === "error" && !m.location().url.endsWith("/favicon.ico") && errors.push(`${m.text()} ${m.location().url}`));
  page.on("pageerror", (e) => errors.push(e.message));
  await openHome(page);
  await scrollThrough(page);
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});

test("reduced motion: everything shows, and nothing moves", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openHome(page);
  await expect(page.locator("h1")).toHaveCSS("opacity", "1");
  await page.waitForLoadState("networkidle");
  const { animations, hidden } = await page.evaluate(() => ({
    animations: document.getAnimations().length,
    hidden: [...document.querySelectorAll("main *")].filter((n) => getComputedStyle(n).opacity === "0").map((n) => n.className),
  }));
  expect(animations).toBe(0);
  expect(hidden).toEqual([]);
  const stage = page.getByRole("region", { name: "Details, up close." }).locator("> div");
  await expect(stage).toHaveCSS("position", "static");
  const image = page.locator("[data-hero-panel] img");
  const before = await image.evaluate((n) => n.getBoundingClientRect().top + scrollY);
  await page.evaluate(() => scrollTo(0, 400));
  await page.waitForTimeout(300);
  expect(await image.evaluate((n) => n.getBoundingClientRect().top + scrollY)).toBe(before);
});

for (const size of [phone, desktop]) {
  test(`axe after the whole page has been seen at ${size.width}`, async ({ page }) => {
    await openHome(page, size);
    await scrollThrough(page);
    await expectNoViolations(page);
    if (size === phone) {
      await page.getByRole("button", { name: "Menu", exact: true }).click();
      await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
      await expectNoViolations(page);
    }
  });
}
