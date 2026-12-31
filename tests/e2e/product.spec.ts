import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { products } from "../../src/data/products";
import { reviews } from "../../src/data/reviews";
import { SIZE_GUIDE_LABEL } from "../../src/data/size-guide";
import { SHIPPING_POLICY } from "../../src/lib/site";

const phone = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };
const touch = { viewport: phone, isMobile: true, hasTouch: true };

async function openPage(page: Page, path: string, size = desktop) {
  await page.setViewportSize(size);
  await page.goto(path);
  await expectSettled(page);
}
/** Until the buy box has taken the place of its unseen fallback, and Next has removed the copy it streamed: each has a bar too. */
async function expectSettled(page: Page) {
  await expect(sizeOf(page, "M")).toBeVisible();
  await expect(page.locator("[data-sticky-bar]")).toHaveCount(1);
}
const main = (page: Page) => page.getByRole("main");
const sizeOf = (page: Page, name: string) => main(page).getByRole("radio", { name: new RegExp(`^${name}\\b`) });
const colourButton = (page: Page, name: string) => main(page).getByRole("group", { name: "Colour" }).getByRole("button", { name });
const addButton = (page: Page) => main(page).getByRole("button", { name: "Add to bag" });
const photos = (page: Page) => main(page).getByRole("list", { name: /^Photos of/ }).getByRole("img");
const drawer = (page: Page) => page.getByRole("dialog", { name: "Your bag" });
const bagButton = (page: Page, count: number) =>
  page.getByRole("banner").getByRole("button", { name: count ? `Bag, ${count} item${count === 1 ? "" : "s"}` : "Bag", exact: true });

/** Fills the stored bag before the page loads. */
async function storeBag(page: Page, lines: unknown[]) {
  await page.addInitScript((value) => {
    if (!sessionStorage.getItem("seeded")) localStorage.setItem("kinra-bag-v1", value);
    sessionStorage.setItem("seeded", "1");
  }, JSON.stringify(lines));
}

/** Waits for running transitions, so axe reads the final colours. */
async function expectNoViolations(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))));
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
}

test("all 12 pages have their title, price, share card and copy", async ({ request }) => {
  for (const { slug, name, price, description, colourways } of products) {
    const response = await request.get(`/products/${slug}`);
    expect(response.status(), slug).toBe(200);
    expect(response.headers()["x-robots-tag"], slug).toContain("noindex");
    const html = await response.text();
    expect(html, slug).toContain(`<title>${name} | Kinra</title>`);
    expect(html.match(/<h1[^>]*>([^<]*)<\/h1>/)?.[1], slug).toBe(name);
    expect(html.replaceAll("<!-- -->", ""), slug).toContain(`$${price}</p>`);
    expect(html, slug).toContain(description);
    expect(html, slug).toMatch(new RegExp(`<link rel="canonical" href="[^"]*/products/${slug}"`));
    for (const tag of ['property="og:image"', 'name="twitter:image"']) {
      expect(html, slug).toMatch(new RegExp(`<meta ${tag} content="[^"]*/products/${slug}-${colourways[0].colour}-front-1024\\.webp"`));
    }
  }
});

test("an unknown product is a 404, and the photos are served", async ({ request }) => {
  expect((await request.get("/products/no-such-product")).status()).toBe(404);
  for (const file of ["/products/mira-black-front-full-960.avif", "/products/sola-champagne-front-full-1024.webp"]) {
    expect((await request.get(file)).status(), file).toBe(200);
  }
});

test("?colour= is applied in the server's answer, and an unknown one falls back", async ({ page, request }) => {
  const ivory = await (await request.get("/products/mira?colour=ivory")).text();
  expect(ivory).toContain("mira-ivory-front-full");
  expect(ivory).not.toContain("mira-black-front-full");
  for (const path of ["/products/mira", "/products/mira?colour=purple"]) {
    const html = await (await request.get(path)).text();
    expect(html, path).toContain("mira-black-front-full");
    expect(html, path).not.toContain("mira-ivory-front-full");
  }

  await openPage(page, "/products/mira?colour=ivory");
  await expect(photos(page)).toHaveCount(2);
  await expect(colourButton(page, "Ivory")).toHaveAttribute("aria-pressed", "true");
  await expect(photos(page).first()).toHaveAttribute("fetchpriority", "high");
});

test("switching colour changes the photos, sizes and address, and keeps the scroll position", async ({ page }) => {
  await openPage(page, "/products/mira");
  await expect(photos(page)).toHaveCount(4);
  await sizeOf(page, "S").check();
  await page.evaluate(() => window.scrollTo(0, 120));
  await colourButton(page, "Ivory").click();
  await expect(page).toHaveURL(/\/products\/mira\?colour=ivory$/);
  await expect(photos(page)).toHaveCount(2);
  await expect(photos(page).first()).toHaveAttribute("src", /mira-ivory-front-full/);
  await expect(colourButton(page, "Black")).toHaveAttribute("aria-pressed", "false");
  // S is sold out in ivory, so it is no longer chosen.
  await expect(sizeOf(page, "S")).toBeDisabled();
  await expect(sizeOf(page, "S")).not.toBeChecked();
  expect(await page.evaluate(() => window.scrollY)).toBe(120);
  await colourButton(page, "Black").click();
  await expect(page).toHaveURL(/\/products\/mira$/);
});

test("sold-out sizes are disabled per colourway and say so", async ({ page }) => {
  await openPage(page, "/products/mira");
  await expect(main(page).getByRole("radio", { name: "XL Sold out" })).toBeDisabled();
  await expect(main(page).getByRole("radio", { name: /Sold out/ })).toHaveCount(1);
});

test("adding without a size asks for one and moves focus to the sizes", async ({ page }) => {
  await openPage(page, "/products/mira");
  await addButton(page).click();
  const group = main(page).getByRole("radiogroup", { name: "Size" });
  await expect(group).toBeFocused();
  await expect(group).toHaveAccessibleDescription("Select a size");
  await expect(addButton(page)).toHaveAccessibleDescription("Select a size");
  await expect(bagButton(page, 0)).toBeVisible();
  await sizeOf(page, "M").check();
  await expect(group).toHaveAccessibleDescription("");
});

test("add to bag: Added, then the drawer; change, remove, reload", async ({ page }) => {
  await openPage(page, "/products/mira");
  const header = await page.getByRole("banner").boundingBox();
  await sizeOf(page, "M").check();
  await addButton(page).click();
  await expect(main(page).getByRole("button", { name: "Added" })).toBeVisible();
  await expect(drawer(page)).toBeHidden();
  await expect(bagButton(page, 1)).toBeVisible();
  expect(await page.getByRole("banner").boundingBox()).toEqual(header);
  await expect(drawer(page)).toBeVisible();

  const line = drawer(page).getByRole("listitem");
  await expect(line).toHaveCount(1);
  await expect(line).toContainText("Mira high-waist full length");
  await expect(line).toContainText("Black / M");
  // The photo stands beside the text, at 4:5.
  const photo = (await line.locator("img").boundingBox())!;
  expect([Math.round(photo.width), Math.round(photo.height)]).toEqual([88, 110]);
  expect((await line.getByRole("link").boundingBox())!.x).toBeGreaterThan(photo.x + photo.width);
  await expect(drawer(page).getByText("You are $52 away from free shipping.")).toBeVisible();
  await expect(drawer(page).getByRole("button", { name: "Decrease quantity" })).toBeDisabled();
  await drawer(page).getByRole("button", { name: "Increase quantity" }).click();
  await expect(drawer(page).getByText("Subtotal $196")).toBeVisible();
  await expect(drawer(page).getByText("You have free shipping.")).toBeVisible();
  await expect(drawer(page).getByRole("link", { name: "Checkout" })).toHaveAttribute("href", "/checkout");
  await expect(drawer(page).getByRole("link", { name: "View bag" })).toHaveAttribute("href", "/cart");

  await page.keyboard.press("Escape");
  await expect(drawer(page)).toBeHidden();
  await expect(addButton(page)).toBeFocused();

  await page.reload();
  await expect(bagButton(page, 2)).toBeVisible();
  await bagButton(page, 2).click();
  await drawer(page).getByRole("button", { name: "Remove Mira high-waist full length, Black / M" }).click();
  await expect(drawer(page).getByText("Your bag is empty.")).toBeVisible();
  await expect(drawer(page).getByRole("heading", { name: "Your bag" })).toBeFocused();
  await expect(drawer(page).getByRole("link", { name: "Shop collections" })).toHaveAttribute("href", "/collections");
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test("a full line is not added to, and stale lines are dropped", async ({ page }) => {
  await storeBag(page, [
    { slug: "mira", colour: "black", size: "m", qty: 10 },
    { slug: "gone", colour: "black", size: "m", qty: 1 },
  ]);
  await openPage(page, "/products/mira");
  await expect(bagButton(page, 10)).toBeVisible();
  await sizeOf(page, "M").check();
  await addButton(page).click();
  await expect(main(page).getByText("Your bag already has 10 of this size, the most it holds.")).toBeVisible();
  await expect(bagButton(page, 10)).toBeVisible();
});

test("exactly $150 has free shipping", async ({ page }) => {
  await storeBag(page, [
    { slug: "sola", colour: "black", size: "m", qty: 1 },
    { slug: "odessa", colour: "ivory", size: "m", qty: 1 },
  ]);
  const sizes = ["sola", "odessa"].map((slug) => products.find((p) => p.slug === slug)!.colourways[0].soldOut);
  expect(sizes.flat()).not.toContain("m");
  await openPage(page, "/products/mira");
  await bagButton(page, 2).click();
  await expect(drawer(page).getByText("Subtotal $150")).toBeVisible();
  await expect(drawer(page).getByText("You have free shipping.")).toBeVisible();
});

test("the size guide opens, traps focus, closes with Esc and returns focus", async ({ page }) => {
  for (const size of [phone, desktop]) {
    await openPage(page, "/products/mira", size);
    const button = main(page).getByRole("button", { name: "Size guide" });
    const dialog = page.getByRole("dialog", { name: "Size guide" });
    await button.click();
    await expect(dialog.getByRole("row")).toHaveCount(6);
    await expect(dialog.getByText(SIZE_GUIDE_LABEL)).toBeVisible();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
    await expectNoViolations(page);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
  }
});

test("details, reviews and related pieces", async ({ page }) => {
  await openPage(page, "/products/mira");
  await main(page).getByText("Shipping and returns", { exact: true }).click();
  for (const line of SHIPPING_POLICY) await expect(main(page).getByText(line)).toBeVisible();

  const list = reviews["mira"]!;
  const section = main(page).getByRole("region", { name: "Reviews" });
  const average = (list.reduce((sum, r) => sum + r.rating, 0) / list.length).toFixed(1);
  const fits = (fit: string) => list.filter((r) => r.fit === fit).length;
  await expect(section.getByText("Sample reviews, concept store")).toBeVisible();
  await expect(section.getByText(`${average} out of 5`)).toBeVisible();
  await expect(section.getByText(`Runs small: ${fits("runs small")}, True to size: ${fits("true to size")}, Runs large: ${fits("runs large")}`)).toBeVisible();
  await expect(section.getByRole("article")).toHaveCount(3);
  await section.getByRole("button", { name: `Show all ${list.length} reviews` }).click();
  await expect(section.getByRole("article")).toHaveCount(list.length);

  const related = main(page).getByRole("list", { name: "You may also like" }).getByRole("link");
  expect(await related.evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href")))).toEqual(
    ["sola", "vesna", "linea", "ione"].map((slug) => `/products/${slug}`),
  );
});

const stage = (page: Page) => main(page).getByRole("list", { name: /^Photos of/ });
const thumbs = (page: Page) => main(page).getByRole("button", { name: /^Show (front view|back view|side view|close-up)$/ });
/** Which photo fills the stage. */
const showing = (page: Page) => stage(page).evaluate((track) => track.scrollLeft / track.clientWidth);

test("the gallery: thumbnails, arrow keys and swipes change the photo together", async ({ page }) => {
  for (const size of [phone, desktop]) {
    await openPage(page, "/products/mira", size);
    await expect(thumbs(page)).toHaveCount(4);
    const live = main(page).getByText(/^Image \d of \d$/);
    const expectView = async (index: number) => {
      await expect(live).toHaveText(`Image ${index + 1} of 4`);
      await expect.poll(() => showing(page)).toBeCloseTo(index, 1);
      for (let i = 0; i < 4; i += 1) await expect(thumbs(page).nth(i)).toHaveAttribute("aria-pressed", String(i === index));
    };
    await expect(live).toHaveAttribute("aria-live", "polite");
    await expectView(0);
    await main(page).getByRole("button", { name: "Show back view" }).click();
    await expectView(1);
    await stage(page).focus();
    await page.keyboard.press("ArrowRight");
    await expectView(2);
    await page.keyboard.press("ArrowLeft");
    await expectView(1);
    // As a swipe does.
    await stage(page).evaluate((track) => track.scrollTo({ left: track.clientWidth * 3, behavior: "instant" }));
    await expectView(3);
    await page.keyboard.press("ArrowRight");
    await expectView(3);
  }
});

test("the gallery: whole 2:3 photos that fit the screen, and a new colour starts at its first view", async ({ page }) => {
  await openPage(page, "/products/mira");
  const box = (await stage(page).boundingBox())!;
  expect(box.width / box.height).toBeCloseTo(2 / 3, 2);
  expect(box.height).toBeCloseTo(desktop.height - 120, 0);
  expect(box.y + box.height).toBeLessThanOrEqual(desktop.height);
  const image = await photos(page).first().evaluate((node: HTMLImageElement) => node.naturalWidth / node.naturalHeight);
  expect(image).toBeCloseTo(2 / 3, 2);
  await thumbs(page).nth(2).click();
  await expect(thumbs(page).nth(2)).toHaveAttribute("aria-pressed", "true");
  await colourButton(page, "Ivory").click();
  await expect(thumbs(page)).toHaveCount(2);
  await expect(thumbs(page).first()).toHaveAttribute("aria-pressed", "true");
  await expect(main(page).getByText("Image 1 of 2")).toBeAttached();
  expect(await showing(page)).toBe(0);
});

test("phone: the sticky bar comes and goes, and never covers the thumbnails", async ({ browser }) => {
  const context = await browser.newContext(touch);
  const page = await context.newPage();
  for (const height of [844, 664, 560]) {
    await page.setViewportSize({ width: 390, height });
    await page.goto("/products/mira");
    await expectSettled(page);
    await expect(page.locator("[data-sticky-bar]")).toHaveAttribute("data-sticky-bar", "hidden");
    for (let y = 0; y <= 700; y += 50) {
      await page.evaluate((top) => scrollTo(0, top), y);
      await page.waitForTimeout(60);
      const covered = await page.evaluate(() => {
        const bar = document.querySelector("[data-sticky-bar]")!;
        const row = document.querySelector('button[aria-label="Show front view"]')!.getBoundingClientRect();
        return bar.getAttribute("data-sticky-bar") === "shown" && row.bottom > bar.getBoundingClientRect().top;
      });
      expect(covered, `${height}, scrolled ${y}`).toBe(false);
    }
  }
  await openPage(page, "/products/mira", phone);
  // The main button comes on screen before the photos have left it, so the bar follows below both.
  await main(page).getByRole("region", { name: "Reviews" }).evaluate((node) => node.scrollIntoView());

  const bar = page.locator("[data-sticky-bar]");
  const button = main(page).getByRole("button", { name: "Add to bag" });
  await expect(bar).toHaveAttribute("data-sticky-bar", "shown");
  await expect(bar).toBeInViewport();
  // Without a size it leads to the sizes, clear of the header and the bar.
  await bar.getByRole("button").click();
  await expect(main(page).getByRole("radiogroup", { name: "Size" })).toBeFocused();
  await expect(main(page).getByRole("radiogroup", { name: "Size" })).toBeInViewport({ ratio: 1 });
  await button.first().scrollIntoViewIfNeeded();
  await expect(bar).toBeHidden();
  await main(page).getByRole("region", { name: "Reviews" }).scrollIntoViewIfNeeded();
  await expect(bar).toBeVisible();
  await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
  await expect(bar).toBeHidden();
  await context.close();
});

test("phone: the bar never covers what has the focus", async ({ page }) => {
  await openPage(page, "/products/mira", phone);
  const bar = page.locator("[data-sticky-bar]");
  await main(page).getByRole("button", { name: "Size guide" }).focus();
  for (let i = 0; i < 16; i += 1) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(60);
    const covered = await bar.evaluate((node) => {
      const active = document.activeElement;
      if (node.getAttribute("data-sticky-bar") !== "shown" || !active || node.contains(active)) return false;
      const [a, b] = [active.getBoundingClientRect(), node.getBoundingClientRect()];
      // A whole card is taller than the room above the bar.
      return a.height < 300 && a.bottom > b.top + 1;
    });
    expect(covered, `stop ${i}`).toBe(false);
  }
});

test("quick-add on a desktop card adds the colourway it shows", async ({ page }) => {
  await page.setViewportSize(desktop);
  await page.goto("/collections/leggings?colour=ivory");
  const card = page.getByRole("list", { name: "Products" }).getByRole("listitem").first();
  const button = card.getByRole("button", { name: "Quick add: Mira high-waist full length, Ivory" });
  await button.click();
  await expect(card.getByRole("button", { name: "XS Sold out" })).toBeDisabled();
  await expectNoViolations(page);
  await page.keyboard.press("Escape");
  await expect(card.getByRole("button", { name: "M", exact: true })).toBeHidden();
  await expect(button).toBeFocused();
  await page.keyboard.press("Enter");
  await card.getByRole("button", { name: "M", exact: true }).click();
  await expect(drawer(page).getByRole("listitem")).toContainText("Ivory / M");
  await expect(bagButton(page, 1)).toBeAttached();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  // Never nested in the link.
  await expect(page.locator("a button, button a")).toHaveCount(0);
});

test("quick-add on a phone opens a sheet, then the bag", async ({ browser }) => {
  const context = await browser.newContext(touch);
  const page = await context.newPage();
  await page.goto("/collections/leggings");
  const button = page.getByRole("button", { name: "Quick add: Mira high-waist full length, Black" });
  await button.click();
  const sheet = page.getByRole("dialog", { name: "Quick add: Mira high-waist full length, Black" });
  await expect(sheet.getByRole("button", { name: "XL Sold out" })).toBeDisabled();
  await expectNoViolations(page);
  await sheet.getByRole("button", { name: "S", exact: true }).click();
  await expect(sheet).toBeHidden();
  await expect(drawer(page).getByRole("listitem")).toContainText("Black / S");
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toBeHidden();
  await expect(button).toBeFocused();
  await context.close();
});

test("axe with items in the drawer, and scrolling is locked without a shift", async ({ page }) => {
  await storeBag(page, [
    { slug: "mira", colour: "black", size: "m", qty: 1 },
    { slug: "wren", colour: "ivory", size: "m", qty: 10 },
  ]);
  for (const size of [phone, desktop]) {
    await openPage(page, "/products/mira", size);
    const left = await main(page).evaluate((node) => node.getBoundingClientRect().left);
    await bagButton(page, 11).click();
    await expect(drawer(page).getByRole("listitem")).toHaveCount(2);
    await expectNoViolations(page);
    expect(await main(page).evaluate((node) => node.getBoundingClientRect().left)).toBe(left);
    await page.mouse.move(20, 400);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  }
});

for (const path of ["/products/mira", "/products/thalia?colour=black"]) {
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
