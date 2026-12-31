import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { contact, contactForm, contentPages, ECOM_ELEVATE, faq, faqGroups } from "../../src/data/content";
import { products } from "../../src/data/products";
import { footerColumns, mainLinks } from "../../src/lib/navigation";
import { SITE_URL } from "../../src/lib/site-url";

const phone = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };
const main = (page: Page) => page.getByRole("main");

/** Waits for running transitions, so axe reads the final colours. */
async function expectNoViolations(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))));
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
}

// Not clientWidth: that counts the reserved scrollbar room and would hide 15 px.
const overflowOf = (page: Page) => page.evaluate(() => Math.floor(document.documentElement.scrollWidth - document.body.getBoundingClientRect().width));

test("every page answers 200 with one h1, a title, its own share card and noindex", { tag: "@smoke" }, async ({ page, request }) => {
  for (const { path, tab, title } of contentPages) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    expect(response?.headers()["x-robots-tag"], path).toContain("noindex");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page).toHaveTitle(`${tab} | Kinra`);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(title);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE_URL + path);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", tab);
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", image!);
    expect((await request.get(new URL(image!).pathname)).status(), image!).toBe(200);
  }
});

test("About, FAQ and Terms say that the images were generated with AI", async ({ page }) => {
  for (const path of ["/about", "/faq", "/terms"]) {
    await page.goto(path);
    await expect(main(page), path).toContainText("generated with AI");
  }
});

test("every link in the header, the phone menu and the footer, and on these pages, leads somewhere", async ({ page, request }) => {
  const links = new Map<string, string | null>();
  const collect = async (scope: string) => {
    const found = await page.locator(`${scope} a[href]`).evaluateAll((nodes) => nodes.map((n) => [n.getAttribute("href")!, n.getAttribute("target") === "_blank" ? n.getAttribute("rel") : null] as const));
    expect(found.length, scope).toBeGreaterThan(0);
    for (const [href, rel] of found) links.set(href, rel);
  };
  await page.setViewportSize(desktop);
  await page.goto("/");
  await collect("header");
  await collect("footer");
  await page.setViewportSize(phone);
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Menu" }).getByRole("link")).toHaveCount(mainLinks.length);
  await collect("dialog[open]");
  for (const { path } of contentPages) {
    await page.goto(path);
    await collect("main");
  }
  for (const { href } of [...mainLinks, ...footerColumns.flatMap((c) => c.links)]) expect([...links.keys()]).toContain(href);

  const external = [...links].filter(([href]) => /^https?:/.test(href));
  console.log(`external: ${external.map(([href]) => href).join(", ")}`);
  expect(external.map(([href]) => href)).toContain(ECOM_ELEVATE.href);
  for (const [href, rel] of external) expect(rel, href).toBe("noopener noreferrer");

  const internal = [...links.keys()].filter((href) => href.startsWith("/"));
  expect(internal.length + external.length).toBe(links.size);
  console.log(`internal: ${internal.join(", ")}`);
  for (const href of internal) expect((await request.get(href)).status(), href).toBe(200);
});

test("the links to Ecom Elevate say that they open a new tab", async ({ page }) => {
  for (const path of ["/about", "/contact"]) {
    await page.goto(path);
    await expect(main(page).getByRole("link", { name: "Visit Ecom Elevate (opens in a new tab)" })).toHaveAttribute("target", "_blank");
  }
  await page.goto("/faq");
  await expect(main(page).locator(`a[href="${ECOM_ELEVATE.href}"]`)).toHaveText("ecomelevatehq.com (opens in a new tab)");
});

test("the care page agrees with the care line of every product", async ({ page }) => {
  await page.goto("/care");
  await expect(main(page)).toContainText("Machine wash cold");
  await expect(main(page)).toContainText("Hang or lay flat to dry.");
  await expect(main(page)).not.toContainText(/tumble/i);
  for (const { slug, care } of products) {
    expect(care, slug).toMatch(/Machine wash cold/);
    expect(care, slug).toMatch(/(Hang|Lay flat) to dry\./);
  }
});

test("privacy: the pages set no cookies, and ask no other site for anything", async ({ page, baseURL }) => {
  const foreign: string[] = [];
  page.on("request", (request) => new URL(request.url()).origin !== new URL(baseURL!).origin && foreign.push(request.url()));
  for (const path of ["/", "/collections", "/products/mira", "/search?q=leg", "/checkout", ...contentPages.map((p) => p.path)]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
  }
  expect(foreign).toEqual([]);
  expect(await page.context().cookies()).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test("FAQ: the answers open and close with the keyboard", async ({ page }) => {
  await page.goto(faq.path);
  const items = main(page).locator("details");
  await expect(items).toHaveCount(faqGroups.flatMap((g) => g.items).length);
  const first = items.first();
  const { question, answer } = faqGroups[0]!.items[0]!;
  await expect(first.getByText(answer)).toBeHidden();
  await first.locator("summary").focus();
  for (const key of ["Enter", "Space"]) {
    await page.keyboard.press(key);
    await expect(first).toHaveAttribute("open", "");
    await expect(first.getByText(answer)).toBeVisible();
    await page.keyboard.press(key);
    await expect(first).not.toHaveAttribute("open");
    await expect(first.getByText(answer)).toBeHidden();
  }
  await page.keyboard.press("Tab");
  await expect(items.nth(1).locator("summary")).toBeFocused();
  await expect(first.locator("summary")).toHaveText(question);
});

test("contact: errors, their summary and focus", async ({ page }) => {
  await page.goto(contact.path);
  const form = page.getByRole("form", { name: "Contact" });
  const field = (label: string) => form.getByLabel(label, { exact: true });
  const send = form.getByRole("button", { name: contactForm.submit });

  await send.click();
  await expect(field("Name")).toBeFocused();
  const summary = form.getByRole("region", { name: "4 fields need attention" });
  await expect(summary.getByRole("link")).toHaveText(["Name: Enter a name.", "Email: Enter an email address.", "Topic: Select a topic.", "Message: Enter a message."]);
  for (const label of ["Name", "Email", "Topic", "Message"]) {
    await expect(field(label)).toHaveAttribute("aria-invalid", "true");
    await expect(field(label)).toHaveAccessibleDescription(/\.$/);
  }
  await expectNoViolations(page);
  await summary.getByRole("link", { name: /^Topic/ }).click();
  await expect(field("Topic")).toBeFocused();

  await field("Name").fill("Sample Name");
  await expect(field("Name")).not.toHaveAttribute("aria-invalid");
  await field("Email").fill("not an address");
  await field("Topic").selectOption("Sizing");
  await field("Message").fill("A sample message.");
  await send.click();
  await expect(field("Email")).toBeFocused();
  await expect(field("Email")).toHaveAccessibleDescription("Enter an email address in the form name@example.com.");
  await expect(form.getByRole("region", { name: "1 field needs attention" })).toBeVisible();
  await expect(form.getByText(contactForm.success)).toBeHidden();
});

test("contact: a complete message shows the notice, and nothing is sent or stored", async ({ page }) => {
  await page.goto(contact.path);
  const form = page.getByRole("form", { name: "Contact" });
  await expect(form.getByText(contactForm.warning)).toBeVisible();
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  // Next may prefetch the site's own pages late (GET with _rsc), and then their scripts; anything else counts.
  page.on("request", (request) => {
    const { origin, pathname, search, searchParams } = new URL(request.url());
    const own = origin === new URL(page.url()).origin && request.method() === "GET";
    if (!own || !(searchParams.has("_rsc") || (pathname.startsWith("/_next/static/") && !search))) requests.push(request.url());
    if (request.url().includes("ample") || request.postData()) requests.push(`with content: ${request.url()}`);
  });
  await form.getByLabel("Name", { exact: true }).fill("Sample Name");
  await form.getByLabel("Email", { exact: true }).fill("sample@example.com");
  await form.getByLabel("Topic").selectOption("Returns");
  await form.getByLabel("Message").fill("A sample message.");
  await form.getByRole("button", { name: contactForm.submit }).click();
  await expect(form.getByRole("status").filter({ hasText: contactForm.success })).toBeVisible();
  for (const label of ["Name", "Email", "Topic", "Message"]) await expect(form.getByLabel(label, { exact: true })).toHaveValue("");
  await page.waitForTimeout(500);
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, ""]);
  await expect(page).toHaveURL(new RegExp(`${contact.path}$`));
  await expectNoViolations(page);
});

for (const { path } of contentPages) {
  test(`${path}: axe and horizontal overflow`, async ({ page }) => {
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      if (path === faq.path) await main(page).locator("summary").first().click();
      expect(await overflowOf(page), `overflow at ${width}`).toBeLessThanOrEqual(0);
      if (width === 390 || width === 1440) await expectNoViolations(page);
    }
  });
}
