import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { checkoutFields, COUNTRIES } from "../../src/lib/checkout";
import { CHECKOUT_NOTICE, CONCEPT_NOTICE, TAX_NOTE } from "../../src/lib/site";

const phone = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };

const MIRA = { slug: "mira", colour: "black", size: "m", qty: 1 };
const SOLA = { slug: "sola", colour: "black", size: "m", qty: 1 };
const ODESSA = { slug: "odessa", colour: "ivory", size: "m", qty: 1 };

const main = (page: Page) => page.getByRole("main");
const banner = (page: Page) => page.getByRole("banner");
const drawer = (page: Page) => page.getByRole("dialog", { name: "Your bag" });
const bagLines = (page: Page) => main(page).getByRole("list", { name: "Items in your bag" }).getByRole("listitem");
const summary = (page: Page) => main(page).getByRole("region", { name: "Summary", exact: true });
const overlay = (page: Page) => page.getByRole("dialog", { name: "Search" });
const field = (page: Page, name: keyof typeof checkoutFields) => main(page).getByLabel(checkoutFields[name].label, { exact: true });

async function open(page: Page, path: string, size = desktop) {
  await page.setViewportSize(size);
  await page.goto(path);
}

/** Fills the storage once, before the first page loads. */
async function store(page: Page, { bag, favourites }: { bag?: unknown[]; favourites?: unknown[] }) {
  await page.addInitScript(
    ([bagValue, favouritesValue]) => {
      if (window.name === "seeded") return;
      window.name = "seeded";
      if (bagValue) localStorage.setItem("kinra-bag-v1", bagValue);
      if (favouritesValue) localStorage.setItem("kinra-favourites-v1", favouritesValue);
    },
    [bag && JSON.stringify(bag), favourites && JSON.stringify(favourites)],
  );
}
const stored = (page: Page) => page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }));

/** Waits for running transitions, so axe reads the final colours. */
async function expectNoViolations(page: Page, name: string) {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))));
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`), name).toEqual([]);
}
async function expectNoOverflow(page: Page, name: string) {
  // Not clientWidth: that counts the reserved scrollbar room and would hide 15 px.
  const overflow = await page.evaluate(() => Math.floor(document.documentElement.scrollWidth - document.body.getBoundingClientRect().width));
  expect(overflow, name).toBeLessThanOrEqual(0);
}

async function fillCheckout(page: Page) {
  await field(page, "email").fill("sample.person@example.com");
  await field(page, "name").fill("Sample Person");
  await field(page, "address").fill("1 Sample Street");
  await field(page, "city").fill("Sampletown");
  await field(page, "region").fill("Sample State");
  await field(page, "postalCode").fill("00000");
  await field(page, "country").selectOption("Nigeria");
}

test.describe("bag page", () => {
  test("from the product page to the drawer to /cart: the same bag", async ({ page }) => {
    await open(page, "/products/mira");
    await main(page).getByRole("radio", { name: "M", exact: true }).check();
    await main(page).getByRole("button", { name: "Add to bag" }).click();
    await expect(drawer(page).getByRole("link", { name: "Checkout" })).toHaveAttribute("href", "/checkout");
    await expect(drawer(page).getByText("later update")).toHaveCount(0);
    await drawer(page).getByRole("link", { name: "View bag" }).click();
    await expect(page).toHaveURL(/\/cart$/);
    await expect(drawer(page)).toBeHidden();
    await expect(banner(page)).toHaveAttribute("data-solid", "true");
    await expect(bagLines(page)).toHaveCount(1);
    await expect(main(page).getByText("Your bag is empty.")).toHaveCount(0);

    const line = bagLines(page).first();
    await expect(line).toContainText("Black / M");
    await expect(line.getByRole("link", { name: "Mira high-waist full length" })).toHaveAttribute("href", "/products/mira");
    const photo = (await line.locator("img").boundingBox())!;
    expect(photo.width / photo.height).toBeCloseTo(4 / 5, 1);
    await expect(line.locator("img")).toHaveAttribute("src", /mira-black-front/);

    // The drawer shows what the page changes.
    await line.getByRole("button", { name: "Increase quantity" }).click();
    await banner(page).getByRole("button", { name: "Bag, 2 items" }).click();
    await expect(drawer(page).getByText("Subtotal $196")).toBeVisible();
  });

  test("the quantity changes the summary, between 1 and 10", async ({ page }) => {
    await store(page, { bag: [{ ...MIRA, colour: "ivory" }] });
    await open(page, "/cart");
    const line = bagLines(page).first();
    await expect(line.getByRole("link")).toHaveAttribute("href", "/products/mira?colour=ivory");
    await expect(summary(page)).toContainText("Subtotal $98");
    await expect(summary(page)).toContainText("Shipping $10");
    await expect(summary(page)).toContainText("Total $108");
    await expect(summary(page)).toContainText("You are $52 away from free shipping.");
    await expect(summary(page)).toContainText(TAX_NOTE);
    await expect(line.getByRole("button", { name: "Decrease quantity" })).toBeDisabled();
    const more = line.getByRole("button", { name: "Increase quantity" });
    await more.click();
    await expect(summary(page)).toContainText("Total $196");
    await expect(summary(page)).toContainText("Shipping Free");
    await expect(line).toContainText("$196");
    for (let i = 0; i < 8; i += 1) await more.click();
    await expect(more).toBeDisabled();
    await expect(summary(page)).toContainText("Total $980");
    await expect(summary(page).getByRole("link", { name: "Checkout" })).toHaveAttribute("href", "/checkout");
    await expect(summary(page).getByRole("link", { name: "Continue shopping" })).toHaveAttribute("href", "/collections");
  });

  test("exactly $150 ships free; removing a line brings the $10 back, then the bag is empty", async ({ page }) => {
    await store(page, { bag: [SOLA, ODESSA] });
    await open(page, "/cart");
    await expect(summary(page)).toContainText("Subtotal $150");
    await expect(summary(page)).toContainText("Shipping Free");
    await expect(summary(page)).toContainText("Total $150");
    const suggestions = main(page).getByRole("list", { name: "You may also like" }).getByRole("listitem");
    await expect(suggestions).toHaveCount(4);
    for (const slug of ["sola", "odessa"]) await expect(suggestions.locator(`a[href="/products/${slug}"]`)).toHaveCount(0);

    await main(page).getByRole("button", { name: "Remove Odessa crop tank, Ivory / M" }).click();
    await expect(bagLines(page)).toHaveCount(1);
    await expect(summary(page)).toContainText("Shipping $10");
    await expect(summary(page)).toContainText("Total $102");
    await expect(main(page).getByRole("status").filter({ hasText: "Odessa crop tank removed." })).toBeAttached();
    expect(await main(page).evaluate((node) => node.contains(document.activeElement))).toBe(true);
    await main(page).getByRole("button", { name: /^Remove Sola/ }).click();
    await expect(main(page).getByText("Your bag is empty.")).toBeVisible();
    await expect(main(page).getByRole("link", { name: "Shop collections" })).toHaveAttribute("href", "/collections");
    expect((await stored(page)).local).toEqual({});
  });

  test.describe("with motion", () => {
    test.use({ contextOptions: { reducedMotion: "no-preference" } });
    test("a removed line closes up, and is out of the bag at once", async ({ page }) => {
      await store(page, { bag: [MIRA, SOLA] });
      await open(page, "/cart");
      const rows = main(page).locator('ul[aria-label="Items in your bag"] > li');
      await expect(rows).toHaveCount(2);
      const heights = await rows.first().evaluate(async (row) => {
        const seen = [row.getBoundingClientRect().height];
        row.querySelector<HTMLButtonElement>('button[aria-label^="Remove"]')!.click();
        while (row.isConnected && seen.length < 200) {
          await new Promise(requestAnimationFrame);
          if (row.isConnected) seen.push(row.getBoundingClientRect().height);
        }
        return seen;
      });
      // Some heights on the way, each no larger than the last.
      expect(heights.filter((h) => h > 1 && h < heights[0]! - 1).length).toBeGreaterThan(1);
      for (let i = 1; i < heights.length; i += 1) expect(heights[i]!).toBeLessThanOrEqual(heights[i - 1]! + 0.5);
      await expect(rows).toHaveCount(1);
      await expect(summary(page)).toContainText("Total $102");
    });

    test("a heart pops when it is filled, not when it is emptied", async ({ page }) => {
      await open(page, "/products/mira");
      const heart = main(page).getByRole("button", { name: "Add Mira to favourites" });
      await expect(heart).toBeVisible();
      const pops = () =>
        page.evaluate(() =>
          document.getAnimations().flatMap((a) => (a instanceof CSSAnimation && a.animationName.includes("pop") ? [a.effect!.getComputedTiming().duration] : [])),
        );
      await heart.click();
      expect(await pops()).toEqual([450]);
      await main(page).getByRole("button", { name: "Remove Mira from favourites" }).click();
      expect(await pops()).toEqual([]);
    });
  });
});

test.describe("favourites", () => {
  test("hearts on a card and the product page, the badge, a reload, the page", async ({ page }) => {
    await open(page, "/collections/leggings");
    const badgeLink = banner(page).getByRole("link", { name: /^Favourites/ });
    await expect(badgeLink).toHaveAccessibleName("Favourites");
    const header = await banner(page).boundingBox();
    const link = await badgeLink.boundingBox();
    const card = main(page).getByRole("list", { name: "Products" }).getByRole("listitem").first();
    const heart = card.getByRole("button", { name: "Add Mira to favourites" });
    await expect(heart).toHaveAttribute("aria-pressed", "false");

    // A clear 44px circle, 12px from the top right corner of the photo.
    const [photo, circle] = [(await card.locator("img").first().boundingBox())!, (await heart.boundingBox())!];
    expect([circle.width, circle.height]).toEqual([44, 44]);
    expect(photo.x + photo.width - circle.x - circle.width).toBeCloseTo(12, 0);
    expect(circle.y - photo.y).toBeCloseTo(12, 0);
    expect(await heart.evaluate((node) => getComputedStyle(node).boxShadow)).toBe("none");

    await heart.click();
    await expect(page).toHaveURL(/\/collections\/leggings$/);
    await expect(card.getByRole("button", { name: "Remove Mira from favourites" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("status").filter({ hasText: "Mira added to favourites." })).toHaveAttribute("role", "status");
    await expect(badgeLink).toHaveAccessibleName("Favourites, 1 piece");
    await expect(badgeLink).toHaveText("1");
    expect(await banner(page).boundingBox()).toEqual(header);
    expect(await badgeLink.boundingBox()).toEqual(link);

    await page.goto("/products/noor");
    const add = (await main(page).getByRole("button", { name: "Add to bag" }).first().boundingBox())!;
    const round = main(page).getByRole("button", { name: "Add Noor to favourites" });
    const box = (await round.boundingBox())!;
    expect([box.width, box.height, box.y]).toEqual([52, 52, add.y]);
    expect(box.x).toBeGreaterThan(add.x + add.width);
    await round.click();
    await expect(badgeLink).toHaveText("2");

    await page.reload();
    await expect(badgeLink).toHaveText("2");
    await expect(main(page).getByRole("button", { name: "Remove Noor from favourites" })).toHaveAttribute("aria-pressed", "true");

    await badgeLink.click();
    await expect(page).toHaveURL(/\/favourites$/);
    const list = main(page).getByRole("list", { name: "Favourites" });
    await expect(list.getByRole("listitem")).toHaveCount(2);
    await expect(main(page).getByText("2 pieces")).toBeVisible();
    await expect(list.getByRole("button", { name: /^Quick add/ })).toHaveCount(2);
    await list.getByRole("button", { name: "Remove Mira from favourites" }).click();
    await expect(list.getByRole("listitem")).toHaveCount(1);
    await expect(main(page).getByRole("region", { name: "Saved pieces" })).toBeFocused();
    await main(page).getByRole("button", { name: "Clear all" }).click();
    await expect(main(page).getByText("No favourites yet.")).toBeVisible();
    await expect(main(page).getByRole("link", { name: "Shop collections" })).toHaveAttribute("href", "/collections");
    await expect(badgeLink).toHaveText("");
    expect((await stored(page)).local).toEqual({});
  });

  test("a stored list loses what is no longer in the shop, and quick-add works from the page", async ({ page }) => {
    await store(page, { favourites: ["gone", "wren", 3] });
    await open(page, "/favourites");
    const list = main(page).getByRole("list", { name: "Favourites" });
    await expect(list.getByRole("listitem")).toHaveCount(1);
    await list.getByRole("button", { name: /^Quick add: Wren/ }).click();
    await list.getByRole("button", { name: "M", exact: true }).click();
    await expect(drawer(page).getByRole("listitem")).toContainText("Wren cover-up");
  });

  test("the heart stays in the corner of every card of The Edit", async ({ page }) => {
    await open(page, "/");
    const items = page.getByRole("region", { name: "The Edit" }).getByRole("listitem");
    for (let i = 0; i < 4; i += 1) {
      const frame = items.nth(i).locator("a > span").first();
      await frame.scrollIntoViewIfNeeded();
      const [photo, heart] = [(await frame.boundingBox())!, (await items.nth(i).getByRole("button", { name: /to favourites$/ }).boundingBox())!];
      expect(photo.x + photo.width - heart.x - heart.width, `card ${i}, right`).toBeCloseTo(12, 0);
      expect(heart.y - photo.y, `card ${i}, top`).toBeCloseTo(12, 0);
    }
  });
});

test.describe("search", () => {
  const results = (page: Page) => overlay(page).getByRole("list", { name: "Results" }).getByRole("link");
  const names = async (page: Page) => (await results(page).allTextContents()).join(" ");

  test("the overlay: suggestions, results while typing, nothing sent", async ({ page }) => {
    await open(page, "/cart");
    await page.waitForLoadState("networkidle");
    await banner(page).getByRole("button", { name: "Search" }).click();
    const box = overlay(page).getByRole("searchbox", { name: "Search products" });
    await expect(box).toBeFocused();
    const chips = overlay(page).getByRole("list", { name: /^(Activities|Collections)$/ }).getByRole("link");
    expect(await chips.evaluateAll((nodes) => nodes.map((n) => [n.textContent, n.getAttribute("href")]))).toEqual([
      ["Run", "/collections?activity=run"],
      ["Studio", "/collections?activity=studio"],
      ["Train", "/collections?activity=train"],
      ["Rest", "/collections?activity=rest"],
      ["Leggings", "/collections/leggings"],
      ["Tops and bras", "/collections/tops-and-bras"],
      ["Sets", "/collections/sets"],
      ["Layers", "/collections/layers"],
    ]);

    const requests: string[] = [];
    page.on("request", (request) => {
      if (!/\.(avif|webp)$/.test(request.url())) requests.push(request.url());
    });
    await box.pressSequentially("legg");
    await expect(overlay(page).getByRole("status")).toHaveText("5 results");
    await expect(results(page)).toHaveCount(5);
    expect(await names(page)).toMatch(/Mira.*Sola.*Vesna.*Ione.*Elara/);
    const mira = results(page).filter({ hasText: "Mira" });
    await expect(mira).toContainText("Leggings");
    await expect(mira).toContainText("$98");
    await expect(mira).toHaveAttribute("href", "/products/mira");
    await expect(mira.locator("img")).toHaveAttribute("src", /mira-black-front/);
    await expect(overlay(page).getByRole("link", { name: "See all 5 results" })).toHaveAttribute("href", "/search?q=legg");
    await expect(chips).toHaveCount(0);

    await box.fill("bra");
    await expect(results(page).first()).toContainText("Linea");
    expect(await names(page)).toMatch(/Linea.*Odessa.*Ione.*Elara/);
    await box.fill("mira");
    await expect(results(page)).toHaveCount(1);
    await expect(results(page)).toContainText("Mira");
    await box.fill("xyzzy");
    await expect(overlay(page).getByText("No pieces match “xyzzy”.")).toBeVisible();
    await expect(overlay(page).getByRole("status")).toHaveText("0 results");
    await expect(chips).toHaveCount(8);
    expect(requests).toEqual([]);
  });

  test("Esc closes from the filled field and returns focus; Tab stays inside", async ({ page }) => {
    await open(page, "/cart");
    const button = banner(page).getByRole("button", { name: "Search" });
    await button.click();
    await page.keyboard.type("bra");
    await expect(results(page)).toHaveCount(5);
    for (const key of ["Tab", "Shift+Tab"]) {
      for (let i = 0; i < 10; i += 1) {
        await page.keyboard.press(key);
        expect(await overlay(page).evaluate((node) => node.contains(document.activeElement))).toBe(true);
      }
    }
    await overlay(page).getByRole("searchbox").focus();
    await page.keyboard.press("Escape");
    await expect(overlay(page)).toBeHidden();
    await expect(button).toBeFocused();
    // It opens empty again.
    await button.click();
    await expect(overlay(page).getByRole("searchbox")).toHaveValue("");
  });

  test("Enter leads to /search, a result to its product", async ({ page }) => {
    await open(page, "/cart");
    const button = banner(page).getByRole("button", { name: "Search" });
    await button.click();
    await page.keyboard.type("tights");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/search\?q=tights$/);
    await expect(overlay(page)).toBeHidden();
    await expect(main(page).getByRole("heading", { level: 1 })).toHaveText("Results for “tights”");
    await expect(main(page).getByRole("list", { name: "Products" }).getByRole("listitem")).toHaveCount(3);
    await button.click();
    await page.keyboard.type("noor");
    await results(page).click();
    await expect(page).toHaveURL(/\/products\/noor$/);
    await expect(overlay(page)).toBeHidden();
  });

  test("/search: in the server's answer, without a match, and empty", async ({ page, request }) => {
    const html = await (await request.get("/search?q=ivory%20leggings")).text();
    expect(html).toContain('href="/products/mira?colour=ivory"');
    expect(html).toMatch(/<meta name="robots" content="noindex/);

    await open(page, "/search?q=leg");
    await expect(main(page).getByText("5 results", { exact: true })).toBeVisible();
    const slugs = () => main(page).getByRole("list", { name: "Products" }).getByRole("link").evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href")!.split("/").at(-1)));
    expect(await slugs()).toEqual(["mira", "sola", "vesna", "ione", "elara"]);
    await open(page, "/search?q=bra");
    expect(await slugs()).toEqual(["linea", "odessa", "calla", "ione", "elara"]);
    await expect(banner(page)).toHaveAttribute("data-solid", "true");
    await open(page, "/search?q=%3Cb%3Exyzzy");
    await expect(main(page).getByText("No pieces match “<b>xyzzy”.")).toBeVisible();
    await expect(main(page).getByRole("link", { name: "Studio" })).toHaveAttribute("href", "/collections?activity=studio");
    for (const path of ["/search", "/search?q=", "/search?q=%20"]) {
      await open(page, path);
      await expect(main(page).getByRole("heading", { level: 1, name: "Search" })).toBeVisible();
      await expect(main(page).getByRole("link")).toHaveCount(8);
    }
  });
});

test.describe("checkout", () => {
  test("an empty bag, and a confirmation without an order", async ({ page }) => {
    await open(page, "/checkout");
    await expect(main(page).getByText("Your bag is empty.")).toBeVisible();
    await expect(main(page).getByRole("link", { name: "Shop collections" })).toHaveAttribute("href", "/collections");
    await expect(main(page).getByRole("form")).toHaveCount(0);
    await page.goto("/checkout/confirmation");
    await expect(page).toHaveURL(/\/$/);
    // A malformed order counts as none.
    await page.evaluate(() => sessionStorage.setItem("kinra-order-v1", '{"number":"KN-ABCDEF"}'));
    await page.goto("/checkout/confirmation");
    await expect(page).toHaveURL(/\/$/);
  });

  test("the form: what it asks for, its errors and where the focus goes", async ({ page }) => {
    await store(page, { bag: [MIRA] });
    await open(page, "/checkout");
    await expect(main(page).getByRole("note")).toHaveText(`${CONCEPT_NOTICE} ${CHECKOUT_NOTICE}`);
    await expect(main(page).getByText("Standard delivery $10")).toBeVisible();
    await expect(main(page).getByRole("radio")).toHaveCount(1);
    await expect(main(page).getByRole("radio", { name: "Demo payment (no charge)" })).toBeChecked();
    await expect(main(page).getByText("This is a concept store. No payment is taken.")).toBeVisible();
    await expect(field(page, "country").getByRole("option")).toHaveText(["Select a country", ...COUNTRIES]);
    // Nothing for a card, and nothing the browser could submit or fill in by itself.
    const controls = await main(page).locator("form :is(input, select)").evaluateAll((nodes) =>
      nodes.map((node) => `${node.getAttribute("name") ?? ""} ${node.getAttribute("autocomplete") ?? ""} ${(node as HTMLInputElement).labels?.[0]?.textContent}`),
    );
    expect(controls).toHaveLength(9);
    expect(controls.join("\n")).not.toMatch(/card|expiry|cvc|cvv|security code|cc-/i);
    for (const control of controls) expect(control.startsWith(" ")).toBe(true);

    const place = main(page).getByRole("button", { name: "Place demo order" });
    await place.click();
    await expect(field(page, "email")).toBeFocused();
    await expect(field(page, "email")).toHaveAttribute("aria-invalid", "true");
    await expect(field(page, "email")).toHaveAccessibleDescription("Enter an email address.");
    await expect(field(page, "apartment")).not.toHaveAttribute("aria-invalid");
    const problems = main(page).getByRole("region", { name: "7 fields need attention" });
    await expect(problems.getByRole("link")).toHaveCount(7);
    await expectNoViolations(page, "errors");

    await fillCheckout(page);
    await expect(problems).toHaveCount(0);
    await field(page, "email").fill("sample.person");
    await field(page, "city").fill(" ");
    await place.click();
    await expect(field(page, "email")).toBeFocused();
    await expect(field(page, "email")).toHaveAccessibleDescription("Enter an email address in the form name@example.com.");
    await main(page).getByRole("link", { name: "City: Enter a city." }).click();
    await expect(field(page, "city")).toBeFocused();
    await expect(page).toHaveURL(/\/checkout$/);
    expect((await stored(page)).session).toEqual({});
  });

  test("a demo order: the confirmation, an empty bag, and nothing sent or kept", async ({ page }) => {
    await store(page, { bag: [SOLA, { ...ODESSA, qty: 2 }] });
    await open(page, "/checkout");
    const requests: { url: string; body: string }[] = [];
    page.on("request", (request) => requests.push({ url: request.url(), body: `${request.method()} ${request.postData() ?? ""}` }));
    await fillCheckout(page);
    await main(page).getByRole("button", { name: "Place demo order" }).click();
    await expect(page).toHaveURL(/\/checkout\/confirmation$/);
    await expect(main(page).getByRole("heading", { level: 1, name: "Thank you. This was a concept order." })).toBeFocused();
    await expect(main(page).getByText(/^Order number KN-[A-Z0-9]{6}$/)).toBeVisible();
    await expect(main(page).getByText("No order was placed. Nothing was charged or sent.")).toBeVisible();
    const lines = main(page).getByRole("list", { name: "Items in the order" }).getByRole("listitem");
    await expect(lines).toHaveCount(2);
    await expect(lines.last()).toContainText("Odessa crop tank");
    await expect(lines.last()).toContainText("$116");
    await expect(main(page)).toContainText("Total $208");
    await expect(main(page).getByRole("link", { name: "Continue shopping" })).toHaveAttribute("href", "/collections");
    await expect(banner(page).getByRole("button", { name: "Bag", exact: true })).toBeVisible();
    await page.waitForLoadState("networkidle");

    const home = new URL(page.url()).host;
    expect(requests.filter(({ url }) => new URL(url).host !== home)).toEqual([]);
    expect(requests.filter(({ body }) => !body.startsWith("GET "))).toEqual([]);
    expect(decodeURIComponent(JSON.stringify(requests))).not.toMatch(/sample/i);
    expect(await stored(page)).toEqual({ local: {}, session: {} });
    expect(await page.evaluate(() => document.cookie)).toBe("");

    // Back at the checkout, nothing of what was typed is left.
    await main(page).getByRole("link", { name: "Continue shopping" }).click();
    await expect(page).toHaveURL(/\/collections$/);
    await main(page).getByRole("button", { name: "Quick add: Mira high-waist full length, Black" }).click();
    await main(page).getByRole("button", { name: "M", exact: true }).click();
    await drawer(page).getByRole("link", { name: "Checkout" }).click();
    await expect(field(page, "email")).toHaveValue("");
    await expect(main(page).getByText("Total $108")).toBeVisible();
    // It was shown once.
    await page.goto("/checkout/confirmation");
    await expect(page).toHaveURL(/\/$/);
  });

  test("only the order is kept in between, without what was typed", async ({ page }) => {
    await store(page, { bag: [MIRA] });
    await page.addInitScript(() => {
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        ((window as unknown as { writes: string[] }).writes ??= []).push(`${key} ${value}`);
        write.call(this, key, value);
      };
    });
    await open(page, "/checkout");
    await fillCheckout(page);
    await main(page).getByRole("button", { name: "Place demo order" }).click();
    await expect(main(page).getByText(/^Order number/)).toBeVisible();
    const writes = (await page.evaluate(() => (window as unknown as { writes: string[] }).writes)).filter((w) => !w.startsWith("kinra-bag-v1"));
    expect(writes).toHaveLength(1);
    const [, value] = /^kinra-order-v1 (.*)$/.exec(writes[0]!)!;
    expect(JSON.parse(value!)).toEqual({
      number: expect.stringMatching(/^KN-/),
      lines: [{ ...MIRA, name: "Mira high-waist full length", price: 98_00 }],
      subtotal: 98_00,
      shipping: 10_00,
      total: 108_00,
    });
  });

  test("phone: the summary comes first and folds; desktop: beside the form", async ({ page }) => {
    await store(page, { bag: [MIRA] });
    await open(page, "/checkout", phone);
    const toggle = main(page).getByRole("button", { name: "Order summary $108" });
    const items = main(page).getByRole("list", { name: "Items in the order" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(items).toBeHidden();
    expect((await toggle.boundingBox())!.y).toBeLessThan((await field(page, "email").boundingBox())!.y);
    await toggle.click();
    await expect(items).toBeVisible();
    await page.setViewportSize(desktop);
    await expect(toggle).toBeHidden();
    await expect(items).toBeVisible();
    expect((await items.boundingBox())!.x).toBeGreaterThan((await field(page, "email").boundingBox())!.x);
  });
});

test.describe("axe and horizontal overflow", () => {
  for (const path of ["/cart", "/favourites", "/search?q=leg", "/search?q=xyzzy", "/checkout"]) {
    test(path, async ({ page }) => {
      await store(page, { bag: [MIRA, { ...ODESSA, qty: 10 }], favourites: ["mira", "thalia", "wren"] });
      for (const width of [320, 390, 768, 1440]) {
        await open(page, path, { width, height: 900 });
        // Also in the summary that is folded on phones.
        await expect(main(page).locator("ul").first()).toBeAttached();
        await expectNoOverflow(page, `overflow at ${width}`);
        if (width === 390 || width === 1440) await expectNoViolations(page, `axe at ${width}`);
      }
    });
  }

  test("/checkout/confirmation", async ({ page }) => {
    const order = { number: "KN-ABC234", lines: [{ ...MIRA, name: "Mira high-waist full length", price: 98_00 }], subtotal: 98_00, shipping: 10_00, total: 108_00 };
    await page.addInitScript((value) => sessionStorage.setItem("kinra-order-v1", value), JSON.stringify(order));
    for (const width of [320, 390, 768, 1440]) {
      await open(page, "/checkout/confirmation", { width, height: 900 });
      await expect(main(page).getByText("Order number KN-ABC234")).toBeVisible();
      await expectNoOverflow(page, `overflow at ${width}`);
      if (width === 390 || width === 1440) await expectNoViolations(page, `axe at ${width}`);
    }
  });

  test("the search overlay with results, and the drawer with items", async ({ page }) => {
    await store(page, { bag: [MIRA, { ...ODESSA, qty: 10 }], favourites: ["mira"] });
    for (const width of [320, 390, 768, 1440]) {
      await open(page, "/cart", { width, height: 900 });
      await banner(page).getByRole("button", { name: "Search" }).click();
      await page.keyboard.type("leg");
      await expect(overlay(page).getByRole("list", { name: "Results" })).toBeVisible();
      const fits = (name: "Search" | "Your bag") =>
        page.getByRole("dialog", { name }).evaluate((node) => [node, ...node.querySelectorAll("*")].every((n) => n.scrollWidth <= n.clientWidth + 1 || getComputedStyle(n).display.startsWith("inline") || n.closest("svg, .visually-hidden")));
      expect(await fits("Search"), `search at ${width}`).toBe(true);
      if (width === 390 || width === 1440) await expectNoViolations(page, `search at ${width}`);
      await page.keyboard.press("Escape");
      await banner(page).getByRole("button", { name: /^Bag/ }).click();
      await expect(drawer(page).getByRole("link", { name: "View bag" })).toBeInViewport();
      expect(await fits("Your bag"), `drawer at ${width}`).toBe(true);
      if (width === 390 || width === 1440) await expectNoViolations(page, `drawer at ${width}`);
    }
  });
});
