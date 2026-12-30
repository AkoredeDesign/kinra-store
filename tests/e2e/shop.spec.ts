import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import { collections } from "../../src/data/collections";
import { products } from "../../src/data/products";

const phone = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };

async function openPage(page: Page, path: string, size = desktop) {
  await page.setViewportSize(size);
  await page.goto(path);
  await expect(count(page)).toBeVisible();
}
const cards = (page: Page) => page.getByRole("list", { name: "Products" }).getByRole("link");
const count = (page: Page) => page.getByRole("main").getByRole("status");
const slugs = (page: Page) => cards(page).evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href")!.replace(/^\/products\/|\?.*$/g, "")));
const prices = async (page: Page) => (await cards(page).getByText(/^\$\d+$/).allTextContents()).map((t) => Number(t.slice(1)));

/** Waits for running transitions, so axe reads the final colours. */
async function expectNoViolations(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))));
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
}

test("/collections shows all 12 products, each linking to its page", async ({ page }) => {
  await openPage(page, "/collections");
  await expect(page.getByRole("heading", { level: 1, name: "Shop all" })).toBeVisible();
  await expect(cards(page)).toHaveCount(12);
  await expect(count(page)).toHaveText("12 pieces");
  expect(await slugs(page)).toEqual(products.map((p) => p.slug));
  await expect(page.getByRole("banner")).toHaveAttribute("data-solid", "true");
});

test("each collection shows its own 3, and an unknown one is a 404", async ({ page, request }) => {
  for (const { slug, name } of collections) {
    await openPage(page, `/collections/${slug}`);
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    expect(await slugs(page)).toEqual(products.filter((p) => p.collection === slug).map((p) => p.slug));
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/collections/${slug}$`));
  }
  expect((await request.get("/collections/no-such-collection")).status()).toBe(404);
  // src/proxy.ts leaves the image files under the same address alone.
  for (const file of ["/collections/leggings-768.avif", "/products/mira-black-front-480.webp"]) {
    expect((await request.get(file)).status(), file).toBe(200);
  }
});

test("filters in the address are already applied in the server's answer", async ({ page, request }) => {
  const html = await (await request.get("/collections?activity=run&colour=champagne")).text();
  for (const { slug } of products) expect(new RegExp(`href="/products/${slug}["?]`).test(html), slug).toBe(["sola", "thalia", "noor"].includes(slug));

  await openPage(page, "/collections/leggings?activity=run");
  expect(await slugs(page)).toEqual(["sola"]);
  await expect(count(page)).toHaveText("1 piece");
  await openPage(page, "/collections?colour=graphite");
  expect(await slugs(page)).toEqual(["vesna", "elara", "saskia"]);
  // A sold-out size does not count, and colour and size go together.
  await openPage(page, "/collections/leggings?size=xs");
  expect(await slugs(page)).toEqual(["mira", "sola", "vesna"]);
  await openPage(page, "/collections/leggings?size=xs&colour=black");
  expect(await slugs(page)).toEqual(["mira", "vesna"]);
  // Repeated names work like a comma; unknown values are ignored.
  await openPage(page, "/collections/leggings?activity=run&activity=rest&colour=purple");
  expect(await slugs(page)).toEqual(["sola", "vesna"]);
});

test("a card shows the colourway that was asked for", async ({ page }) => {
  await openPage(page, "/collections/leggings?colour=ivory");
  await expect(cards(page).locator("img").first()).toHaveAttribute("src", /mira-ivory-front/);
  await expect(cards(page).first()).toHaveAttribute("href", "/products/mira?colour=ivory");
});

test("filters by activity, colour and size with the popovers", async ({ page }) => {
  await openPage(page, "/collections");
  const bar = page.getByRole("group", { name: "Filter and sort" });
  await bar.getByRole("button", { name: "Activity" }).click();
  await bar.getByRole("checkbox", { name: "Run" }).check();
  await expect(page).toHaveURL(/\/collections\?activity=run$/);
  await expect(count(page)).toHaveText("4 pieces");
  // Still open, so that several can be ticked.
  await expect(bar.getByRole("checkbox", { name: "Run" })).toBeChecked();

  await bar.getByRole("button", { name: "Colour" }).click();
  await expect(bar.getByRole("checkbox", { name: "Run" })).toBeHidden();
  await bar.getByRole("checkbox", { name: "Black" }).check();
  await bar.getByRole("checkbox", { name: "Champagne" }).check();
  await expect(page).toHaveURL(/\?activity=run&colour=black,champagne$/);
  await bar.getByRole("button", { name: "Size" }).click();
  await bar.getByRole("checkbox", { name: "XS", exact: true }).check();
  await expect(page).toHaveURL(/&size=xs$/);

  const active = page.getByRole("list", { name: "Active filters" }).getByRole("button");
  await expect(active).toHaveText(["Run", "Black", "Champagne", "Size XS"]);
  await page.getByRole("button", { name: "Remove Run" }).click();
  await expect(page).toHaveURL(/\?colour=black,champagne&size=xs$/);
  await expect(count(page)).toBeFocused();
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page).toHaveURL(/\/collections$/);
  await expect(count(page)).toHaveText("12 pieces");
  await expect(active).toHaveCount(0);
});

test("a popover closes with Esc and returns focus, and closes on a click outside", async ({ page }) => {
  await openPage(page, "/collections");
  const button = page.getByRole("button", { name: "Colour", exact: true });
  const option = page.getByRole("checkbox", { name: "Black" });
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab");
  await expect(option).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(option).toBeHidden();
  await expect(button).toBeFocused();
  await button.click();
  await count(page).click();
  await expect(option).toBeHidden();
});

test("filtering keeps the scroll position", async ({ page }) => {
  await openPage(page, "/collections");
  await page.evaluate(() => window.scrollTo(0, 300));
  await page.getByRole("button", { name: "Activity" }).click();
  await page.getByRole("checkbox", { name: "Studio" }).check();
  await expect(page).toHaveURL(/activity=studio/);
  await expect(count(page)).not.toHaveText("12 pieces");
  expect(await page.evaluate(() => window.scrollY)).toBe(300);
});

test("sorts by price, from the address and from the menu", async ({ page }) => {
  const ascending = products.map((p) => p.price).toSorted((a, b) => a - b);
  await openPage(page, "/collections?sort=price-asc");
  expect(await prices(page)).toEqual(ascending);
  await page.getByRole("button", { name: "Sort: Price low to high" }).click();
  await page.getByRole("radio", { name: "Price high to low" }).check();
  await expect(page).toHaveURL(/\?sort=price-desc$/);
  await expect.poll(() => prices(page)).toEqual(ascending.toReversed());
  await page.getByRole("radio", { name: "Featured" }).check();
  await expect(page).toHaveURL(/\/collections$/);
});

test("empty state", async ({ page }) => {
  await openPage(page, "/collections/leggings?activity=run&colour=graphite&sort=price-asc");
  await expect(page.getByText("No pieces match these filters.")).toBeVisible();
  await expect(count(page)).toHaveText("0 pieces");
  await expectNoViolations(page);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(cards(page)).toHaveCount(3);
  await expect(page).toHaveURL(/\/collections\/leggings\?sort=price-asc$/);
  await expect(count(page)).toBeFocused();
});

test("phone: the filter sheet filters, traps focus, closes with Esc and returns focus", async ({ page }) => {
  await openPage(page, "/collections", phone);
  await expect(page.getByRole("button", { name: "Activity" })).toBeHidden();
  const button = page.getByRole("button", { name: /^Filters/ });
  const sheet = page.getByRole("dialog", { name: "Filters" });
  await button.click();
  await expect(sheet.getByRole("heading", { name: "Filters" })).toBeVisible();
  await expectNoViolations(page);
  const controls = await sheet.locator("button, input").count();
  for (const key of ["Tab", "Shift+Tab"]) {
    for (let i = 0; i <= controls; i += 1) {
      await page.keyboard.press(key);
      expect(await sheet.evaluate((node) => node.contains(document.activeElement))).toBe(true);
    }
  }
  await sheet.getByRole("checkbox", { name: "Rest" }).check();
  await sheet.getByRole("checkbox", { name: "Ivory" }).check();
  await expect(page).toHaveURL(/\?activity=rest&colour=ivory$/);
  await sheet.getByRole("button", { name: "Show 1 piece" }).click();
  await expect(sheet).toBeHidden();
  await expect(button).toBeFocused();
  await expect(button).toHaveText("Filters (2)");
  expect(await slugs(page)).toEqual(["wren"]);
  await button.click();
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(button).toBeFocused();
});

test("the second photo shows on hover, and is not downloaded on a phone", async ({ page, browser }) => {
  await openPage(page, "/collections/leggings");
  const second = page.locator('img[src*="mira-black-side"]').locator("xpath=ancestor::span[1]");
  await expect(second).toHaveCSS("opacity", "0");
  await cards(page).first().hover();
  await expect(second).toHaveCSS("opacity", "1");

  const context = await browser.newContext({ viewport: phone, isMobile: true, hasTouch: true });
  const touch = await context.newPage();
  const requests: string[] = [];
  touch.on("request", (request) => requests.push(request.url()));
  await touch.goto("/collections/leggings", { waitUntil: "networkidle" });
  await touch.getByRole("contentinfo").scrollIntoViewIfNeeded();
  await touch.waitForLoadState("networkidle");
  expect(requests.some((url) => url.includes("mira-black-front"))).toBe(true);
  expect(requests.filter((url) => url.includes("-side-"))).toEqual([]);
  await context.close();
});

for (const kind of ["phone", "desktop"] as const) {
  test(`the quick-add button on a ${kind}: a clear circle on the photo, with no blur and nothing behind it, and a readable icon`, async ({ browser }) => {
    test.setTimeout(60_000);
    const context = await browser.newContext(kind === "phone" ? { viewport: phone, isMobile: true, hasTouch: true, reducedMotion: "reduce" } : { viewport: desktop, reducedMotion: "reduce" });
    const page = await context.newPage();
    // Every piece, then the lightest fabrics.
    for (const path of ["/collections", "/collections/leggings", "/collections?colour=ivory"]) {
      await page.goto(path);
      const items = page.getByRole("list", { name: "Products" }).getByRole("listitem");
      let worst = 21;
      for (const item of await items.all()) {
        await item.evaluate((node) => node.scrollIntoView({ block: "center" }));
        const image = item.locator("img").first();
        await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
        const button = item.getByRole("button", { name: /^Quick add/ });
        const [photo, circle] = [(await image.boundingBox())!, (await button.boundingBox())!];
        expect([circle.width, circle.height]).toEqual([44, 44]);
        expect(photo.x + photo.width - circle.x - circle.width).toBeCloseTo(12, 0);
        expect(photo.y + photo.height - circle.y - circle.height).toBeCloseTo(12, 0);
        const look = await button.evaluate((node) => {
          const { boxShadow, borderRadius, backdropFilter } = getComputedStyle(node);
          const over = node.closest("[data-open]")!;
          return { boxShadow, borderRadius, backdropFilter, behind: [getComputedStyle(over).backgroundImage, getComputedStyle(over, "::before").content, getComputedStyle(over, "::after").content] };
        });
        expect(look).toEqual({ boxShadow: "none", borderRadius: "999px", backdropFilter: "none", behind: ["none", "none", "none"] });

        // The white icon against the worst pixel really drawn behind it.
        const icon = (await button.locator("svg").boundingBox())!;
        await button.locator("svg").evaluate((node) => (node.style.visibility = "hidden"));
        const pixels = await sharp(await page.screenshot({ clip: icon })).removeAlpha().raw().toBuffer();
        for (let i = 0; i < pixels.length; i += 3) {
          const [r, g, b] = [0, 1, 2].map((c) => {
            const v = pixels[i + c]! / 255;
            return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
          });
          worst = Math.min(worst, 1.05 / (0.2126 * r! + 0.7152 * g! + 0.0722 * b! + 0.05));
        }
      }
      console.log(`${kind} ${path}: the icon has at least ${worst.toFixed(1)}:1`);
      expect(worst).toBeGreaterThanOrEqual(3);
    }
    await context.close();
  });
}

for (const path of ["/collections", ...collections.map((c) => `/collections/${c.slug}`)]) {
  test(`${path}: axe and horizontal overflow`, async ({ page }) => {
    for (const width of [320, 390, 768, 1440]) {
      await openPage(page, path, { width, height: 900 });
      // Not clientWidth: that counts the reserved scrollbar room and would hide 15 px.
      const overflow = await page.evaluate(() => Math.floor(document.documentElement.scrollWidth - document.body.getBoundingClientRect().width));
      expect(overflow, `overflow at ${width}`).toBeLessThanOrEqual(0);
      if (width === 390 || width === 1440) await expectNoViolations(page);
    }
  });
}

test("axe with a popover open", async ({ page }) => {
  await openPage(page, "/collections?colour=black");
  for (const name of ["Colour (1)", "Sort: Featured"]) {
    await page.getByRole("button", { name }).click();
    await expectNoViolations(page);
  }
});
