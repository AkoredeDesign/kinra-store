import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { footerColumns, mainLinks } from "../../src/lib/navigation";
import { CONCEPT_NOTICE } from "../../src/lib/site";

const PAGES = ["/", "/favourites", "/cart", "/no-such-page"];
const phone = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };

async function openPage(page: Page, size: { width: number; height: number }, path = "/") {
  await page.setViewportSize(size);
  await page.goto(path);
}

/** Tabs around the open dialog both ways and checks that focus never leaves it. */
async function expectFocusTrap(page: Page, name: string) {
  const dialog = page.getByRole("dialog", { name });
  const count = await dialog.locator("a[href], button, input").count();
  for (const key of ["Tab", "Shift+Tab"]) {
    for (let i = 0; i <= count; i += 1) {
      await page.keyboard.press(key);
      expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
    }
  }
}

/** Waits for running transitions, so axe reads the final colours. */
async function expectNoViolations(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))));
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
}

test("the skip link is the first stop and leads to the main content", async ({ page }) => {
  await openPage(page, desktop);
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("header links", async ({ page }) => {
  await openPage(page, desktop);
  const links = page.getByRole("navigation", { name: "Main" }).getByRole("link");
  await expect(links).toHaveText(["Shop", "Leggings", "Tops and bras", "Sets", "Layers", "About"]);
  expect(await links.evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href")))).toEqual(mainLinks.map((l) => l.href));
  await expect(page.getByRole("banner").getByRole("link", { name: "Favourites" })).toHaveAttribute("href", "/favourites");
  // The menu button is for narrow screens only, on every kind of page.
  for (const path of ["/", "/cart", "/products/mira"]) {
    await page.goto(path);
    await expect(page.getByRole("banner").getByRole("button", { name: "Search" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Menu", exact: true })).toBeHidden();
  }
});

test("the header turns solid after the first panel, without moving", async ({ page }) => {
  await openPage(page, desktop);
  const header = page.getByRole("banner");
  await expect(header).toHaveAttribute("data-tone", "glass-light");
  await expect(header).toHaveAttribute("data-solid", "false");
  const before = await header.boundingBox();
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await expect(header).toHaveAttribute("data-solid", "true");
  expect(await header.boundingBox()).toEqual(before);
});

test("phone menu: opens, traps focus, closes with Esc and returns focus", async ({ page }) => {
  await openPage(page, phone);
  await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();
  const button = page.getByRole("button", { name: "Menu", exact: true });
  await button.click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu.getByRole("link")).toHaveText(mainLinks.map((l) => l.label));
  for (const link of await menu.getByRole("link").all()) await expect(link).toBeInViewport();
  await expectNoViolations(page);
  await expectFocusTrap(page, "Menu");
  // Scrolling is locked.
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
});

for (const size of [phone, desktop]) {
  test(`bag drawer at ${size.width}: opens, traps focus, closes and returns focus`, async ({ page }) => {
    await openPage(page, size);
    const button = page.getByRole("button", { name: "Bag", exact: true });
    const drawer = page.getByRole("dialog", { name: "Your bag" });
    await button.click();
    await expect(drawer.getByRole("heading", { name: "Your bag" })).toBeVisible();
    await expect(drawer.getByText("Your bag is empty.")).toBeVisible();
    await expect(drawer.getByText("Free shipping on orders of $150 or more.")).toBeVisible();
    await expectNoViolations(page);
    // Full width on phones: the page's own width, which leaves out this Chrome's scrollbar.
    const pageWidth = await page.evaluate(() => document.body.getBoundingClientRect().width);
    expect((await drawer.boundingBox())?.width).toBe(size === phone ? pageWidth : 440);
    await expectFocusTrap(page, "Your bag");
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(button).toBeFocused();

    await button.click();
    await drawer.getByRole("button", { name: "Close bag" }).click();
    await expect(drawer).toBeHidden();
    await expect(button).toBeFocused();

    await button.click();
    await drawer.getByRole("link", { name: "Shop collections" }).click();
    await expect(page).toHaveURL(/\/collections$/);
    await expect(drawer).toBeHidden();
  });
}

test("a click on the scrim closes the bag drawer", async ({ page }) => {
  await openPage(page, desktop);
  await page.getByRole("button", { name: "Bag", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Your bag" })).toBeVisible();
  await page.mouse.click(200, 500);
  await expect(page.getByRole("dialog", { name: "Your bag" })).toBeHidden();
});

test("search overlay: opens on the field and closes", async ({ page }) => {
  await openPage(page, desktop);
  const button = page.getByRole("button", { name: "Search", exact: true });
  const search = page.getByRole("dialog", { name: "Search" });
  await button.click();
  await expect(search.getByRole("searchbox", { name: "Search products" })).toBeFocused();
  await expect(search.getByRole("list", { name: "Activities" })).toBeVisible();
  await expectNoViolations(page);
  await page.keyboard.press("Escape");
  await expect(search).toBeHidden();
  await expect(button).toBeFocused();
  await button.click();
  await search.getByRole("button", { name: "Close search" }).click();
  await expect(search).toBeHidden();
});

test("newsletter: a valid address gets the message, and nothing is sent or stored", async ({ page }) => {
  await openPage(page, desktop);
  const footer = page.getByRole("contentinfo");
  const field = footer.getByLabel("Email address");
  const message = footer.getByText("Concept store: nothing was sent or stored.");
  await field.scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  // Next may prefetch the site's own pages late (GET with _rsc), and then their scripts; anything else counts.
  page.on("request", (request) => {
    const { origin, pathname, search, searchParams } = new URL(request.url());
    const ownFile = origin === new URL(page.url()).origin && pathname.startsWith("/_next/static/") && !search;
    if (request.method() !== "GET" || !(ownFile || searchParams.has("_rsc"))) requests.push(request.url());
  });

  await field.fill("not an address");
  await footer.getByRole("button", { name: "Sign up" }).click();
  await expect(message).toBeHidden();
  await field.fill("someone@example.com");
  await footer.getByRole("button", { name: "Sign up" }).click();
  await expect(message).toBeVisible();
  await expect(field).toHaveValue("");
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, ""]);
});

test("footer links, social links and concept notice", async ({ page }) => {
  await openPage(page, desktop);
  const footer = page.getByRole("contentinfo");
  const links = footer.getByRole("navigation", { name: "Footer" }).getByRole("link");
  expect(await links.evaluateAll((nodes) => nodes.map((n) => [n.textContent, n.getAttribute("href")]))).toEqual(
    footerColumns.flatMap((c) => c.links.map((l) => [l.label, l.href])),
  );
  for (const [name, href] of [
    ["Instagram", "https://www.instagram.com/ecomelevatehq"],
    ["TikTok", "https://www.tiktok.com/@ecomelevate_hq"],
    ["X", "https://x.com/ecom_elevate_"],
    ["YouTube", "https://youtube.com/@ecom_elevate"],
  ]) {
    const link = footer.getByRole("link", { name: `Ecom Elevate on ${name} (`, exact: false });
    await expect(link).toHaveAttribute("href", href!);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
  await expect(footer.getByText(CONCEPT_NOTICE)).toBeVisible();
});

for (const size of [phone, desktop]) {
  test(`the page ends with the footer at ${size.width}`, async ({ page }) => {
    for (const path of ["/", "/collections", "/collections/leggings", "/products/mira", "/cart"]) {
      await openPage(page, size, path);
      await page.evaluate(() => document.fonts.ready);
      const end = () =>
        page.evaluate(() => {
          scrollTo(0, document.documentElement.scrollHeight);
          const total = document.documentElement.scrollHeight;
          return { left: total - scrollY - innerHeight, below: total - scrollY - document.querySelector("footer")!.getBoundingClientRect().bottom };
        });
      // Until the page has stopped growing.
      await expect.poll(async () => Math.abs((await end()).left), { message: path }).toBeLessThanOrEqual(1);
      await page.waitForLoadState("networkidle");
      const { left, below } = await end();
      expect(Math.abs(left), `${path}: left to scroll`).toBeLessThanOrEqual(1);
      expect(Math.abs(below), `${path}: below the footer`).toBeLessThanOrEqual(1);
      // The bar for Add to bag is gone here, and keeps no room.
      if (path === "/products/mira") await expect(page.locator("[data-sticky-bar]").last()).toBeHidden();
    }
  });
}

test("/favourites and /cart are empty", async ({ page }) => {
  await openPage(page, desktop, "/favourites");
  await expect(page.getByRole("heading", { level: 1, name: "Favourites" })).toBeVisible();
  await expect(page.getByText("No favourites yet.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Shop collections" })).toHaveAttribute("href", "/collections");
  await expect(page.getByRole("banner")).toHaveAttribute("data-solid", "true");
  await page.goto("/cart");
  await expect(page.getByRole("heading", { level: 1, name: "Your bag" })).toBeVisible();
  const main = page.getByRole("main");
  await expect(main.getByText("Your bag is empty.")).toBeVisible();
  await expect(main.getByText("Free shipping on orders of $150 or more.")).toBeVisible();
  await expect(main.getByRole("link", { name: "Shop collections" })).toHaveAttribute("href", "/collections");
});

test("an unknown address is a 404 with a way back", async ({ page }) => {
  for (const path of ["/no-such-page", "/products/no-such-product"]) {
    expect((await page.goto(path))?.status(), path).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: "Shop all" })).toHaveAttribute("href", "/collections");
  }
});

test("reduced motion: everything shows, at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPage(page, phone);
  await expect(page.getByRole("heading", { level: 1, name: "Move beautifully." })).toBeVisible();
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  const { running, opacities } = await menu.evaluate((node) => ({
    running: document.getAnimations().length,
    opacities: [node, ...node.querySelectorAll("li")].map((n) => getComputedStyle(n).opacity),
  }));
  expect(running).toBe(0);
  expect(new Set(opacities)).toEqual(new Set(["1"]));
});

test("the headline fits: 45% of the panel at 1440, the whole panel at 320", async ({ page }) => {
  for (const [width, share] of [[1440, 0.45], [320, 1]] as const) {
    await openPage(page, { width, height: 800 });
    await page.evaluate(() => document.fonts.ready);
    const { right, limit, size } = await page.locator("[data-hero-panel]").evaluate((panel, part) => {
      const h1 = panel.querySelector("h1")!;
      const range = document.createRange();
      range.selectNodeContents(h1);
      const box = panel.getBoundingClientRect();
      const padding = Number.parseFloat(getComputedStyle(panel).paddingRight);
      return {
        right: range.getBoundingClientRect().right,
        limit: box.left + box.width * part - (part === 1 ? padding : 0),
        size: Number.parseFloat(getComputedStyle(h1).fontSize),
      };
    }, share);
    expect(right).toBeLessThanOrEqual(limit);
    expect(size).toBeGreaterThanOrEqual(44);
  }
});

test("development pages are a 404 in production", async ({ request }) => {
  for (const path of ["/dev/motion", "/dev/share-card"]) expect((await request.get(path)).status(), path).toBe(404);
});

test("the icons and the manifest are linked and served", { tag: "@smoke" }, async ({ page, request }) => {
  await page.goto("/");
  for (const [selector, href, type] of [
    ['link[rel="icon"][type="image/svg+xml"]', "/icon.svg", "image/svg+xml"],
    ['link[rel="icon"][type="image/png"]', "/icon-32.png", "image/png"],
    ['link[rel="shortcut icon"]', "/favicon.ico", "image/x-icon"],
    ['link[rel="apple-touch-icon"]', "/apple-touch-icon.png", "image/png"],
    ['link[rel="manifest"]', "/manifest.webmanifest", "application/manifest+json"],
  ] as const) {
    await expect(page.locator(selector)).toHaveAttribute("href", href);
    const response = await request.get(href);
    expect(response.status(), href).toBe(200);
    expect(response.headers()["content-type"], href).toContain(type);
  }
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ name: "Kinra", short_name: "Kinra", display: "browser" });
  for (const { src } of manifest.icons) expect((await request.get(src)).status(), src).toBe(200);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", manifest.theme_color);
});

test("other pages do not load the hero photo", async ({ page }) => {
  const hero: string[] = [];
  page.on("request", (request) => request.url().includes("/hero/") && hero.push(request.url()));
  await page.goto("/care", { waitUntil: "networkidle" });
  expect(hero).toEqual([]);
  await page.goto("/", { waitUntil: "networkidle" });
  expect(new Set(hero).size).toBe(1);
});

for (const path of PAGES) {
  test(`${path}: axe and horizontal overflow`, async ({ page }) => {
    for (const width of [320, 390, 768, 1440]) {
      await openPage(page, { width, height: 900 }, path);
      // Not clientWidth: that counts the reserved scrollbar room and would hide 15 px.
      const overflow = await page.evaluate(() => Math.floor(document.documentElement.scrollWidth - document.body.getBoundingClientRect().width));
      expect(overflow, `overflow at ${width}`).toBeLessThanOrEqual(0);
      if (width === 390 || width === 1440) await expectNoViolations(page);
    }
  });
}
