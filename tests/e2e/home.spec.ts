import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { CONCEPT_NOTICE } from "../../src/lib/site";
import { SITE_URL } from "../../src/lib/site-url";

test.describe("home", { tag: "@smoke" }, () => {
  test("loads with the wordmark and the concept notice", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: "KINRA" })).toBeVisible();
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

  test("the font samples page is a 404 in production", async ({ request }) => {
    expect((await request.get("/dev/fonts")).status()).toBe(404);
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
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
