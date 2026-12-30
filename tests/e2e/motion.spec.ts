import { expect, test, type Page } from "@playwright/test";

// The other specs run with motion off.
test.use({ contextOptions: { reducedMotion: "no-preference" } });

const phone = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };

/** Collects layout shifts from the first paint on. */
async function watchShifts(page: Page) {
  await page.addInitScript(() => {
    const store = window as unknown as { shifts: string[] };
    store.shifts = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean; sources: { node?: Node }[] })[]) {
        if (!entry.hadRecentInput) store.shifts.push(`${entry.value.toFixed(5)} ${entry.sources.map((s) => (s.node as Element)?.className ?? s.node?.nodeName).join(", ")}`);
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  return () => page.evaluate(() => (window as unknown as { shifts: string[] }).shifts);
}

/** Everything in main that is still faint, masked, or out of its place. */
const unfinished = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("main *")]
      // The second photo of a card shows on hover.
      .filter((n) => !n.closest("a")?.querySelector("img[src*='-side-']")?.closest("span")?.contains(n))
      // The captions of the detail story show one at a time on phones.
      .filter((n) => !n.matches("li[data-active=false] > p"))
      .filter((n) => {
        const { opacity, clipPath, scale } = getComputedStyle(n);
        const disabled = n.matches(":disabled, [aria-disabled=true]");
        const masked = clipPath !== "none" && !n.className.toString().includes("visually-hidden");
        return (Number(opacity) < 1 && !disabled) || masked || scale !== "none" || ["wait", "hidden", "shown"].includes(n.getAttribute("data-reveal") ?? "");
      })
      .map((n) => `${n.tagName} ${n.className}`),
  );

for (const size of [phone, desktop]) {
  test(`home at ${size.width}: the headline is up within 4 s, nothing stays hidden, nothing shifts`, async ({ page }) => {
    test.setTimeout(60_000);
    const shifts = await watchShifts(page);
    await page.setViewportSize(size);
    // Once before, so that the 4 s do not count a cold server and browser.
    await page.goto("/", { waitUntil: "networkidle" });
    await page.goto("/", { waitUntil: "commit" });
    const h1 = page.locator("h1");
    await expect(h1).toHaveAttribute("data-reveal", "done", { timeout: 4000 });
    await expect(h1).toHaveCSS("opacity", "1");
    const { total, step } = await page.evaluate(() => ({ total: document.documentElement.scrollHeight, step: innerHeight / 2 }));
    for (let y = 0; y <= total; y += step) {
      await page.evaluate((top) => scrollTo(0, top), y);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(6000);
    expect(await unfinished(page)).toEqual([]);
    expect(await shifts()).toEqual([]);
  });
}

test("content below the first screen waits, then enters when it is reached", async ({ page }) => {
  await page.setViewportSize(desktop);
  await page.goto("/");
  const heading = page.getByRole("heading", { name: "Shop by collection" });
  await expect(heading).toHaveAttribute("data-reveal", "hidden");
  // The failsafe is for what the browser never reports on, not for what is simply further down.
  await page.waitForTimeout(6500);
  await expect(heading).toHaveCSS("opacity", "0");
  await heading.evaluate((node) => scrollTo(0, node.getBoundingClientRect().top + scrollY - innerHeight / 2));
  await expect(heading).toHaveAttribute("data-reveal", "done");
  await expect(heading).toHaveCSS("opacity", "1");
});

test("what the page flies past is shown without its entrance", async ({ page }) => {
  await page.setViewportSize(desktop);
  await page.goto("/", { waitUntil: "networkidle" });
  const last = page.getByRole("heading", { name: "Move beautifully.", level: 2 });
  await expect(last).toHaveAttribute("data-reveal", "hidden");
  const states = await last.evaluate(async (node) => {
    const seen: (string | undefined)[] = [];
    new MutationObserver(() => seen.push(node.dataset.reveal)).observe(node, { attributes: true, attributeFilter: ["data-reveal"] });
    // By the clock, about 6 pixels per millisecond, however slow the machine is.
    const start = performance.now();
    while (scrollY < document.documentElement.scrollHeight - innerHeight - 1) {
      scrollTo({ top: (performance.now() - start) * 6, behavior: "instant" });
      await new Promise(requestAnimationFrame);
    }
    await new Promise((done) => setTimeout(done, 300));
    return seen;
  });
  expect(states).toEqual(["done"]);
  await expect(last).toHaveCSS("opacity", "1");
});

test("the first gallery photo and the banner are opaque from the start", async ({ page }) => {
  for (const [path, image] of [["/products/mira", "[data-gallery] img"], ["/collections/leggings", "main img"]] as const) {
    await page.goto(path, { waitUntil: "commit" });
    const photo = page.locator(image).first();
    await photo.waitFor({ state: "attached" });
    const styles = await photo.evaluate((node) => {
      const values = [];
      for (let at: Element | null = node; at; at = at.parentElement) values.push(getComputedStyle(at).opacity, getComputedStyle(at).clipPath);
      return values;
    });
    expect(new Set(styles), path).toEqual(new Set(["1", "none"]));
  }
});

test("The Edit: a press of next glides one card along and shifts nothing", async ({ page }) => {
  const shifts = await watchShifts(page);
  await page.setViewportSize(desktop);
  await page.goto("/");
  const region = page.getByRole("region", { name: "The Edit" });
  await region.getByRole("list").evaluate((node) => scrollTo(0, node.getBoundingClientRect().top + scrollY - 200));
  await expect(region.getByRole("list")).toHaveAttribute("data-reveal", "done");
  const cards = region.getByRole("listitem");
  const left = (await cards.first().boundingBox())!.x;
  for (const index of [1, 2]) {
    await region.getByRole("button", { name: "Next piece" }).click();
    await expect(cards.nth(index)).toHaveAttribute("data-active", "true");
    await expect.poll(async () => Math.abs((await cards.nth(index).boundingBox())!.x - left)).toBeLessThan(1);
    await page.waitForTimeout(1000);
  }
  await expect(region.getByRole("button", { name: "Next piece" })).toBeDisabled();
  expect(await shifts()).toEqual([]);
});

test("the gallery crossfades: the old photo fades over the new one, and the stage is never empty", async ({ page }) => {
  const shifts = await watchShifts(page);
  await page.setViewportSize(desktop);
  await page.goto("/products/mira");
  const slides = page.getByRole("list", { name: /^Photos of/ }).getByRole("listitem");
  await page.getByRole("button", { name: "Show side view" }).click();
  const [old, next] = [slides.nth(0).locator("> div"), slides.nth(2).locator("> div")];
  await expect.poll(() => old.evaluate((node) => node.getAnimations().length)).toBe(1);
  // Both lie on the stage, and the one below is whole.
  expect(Math.round((await old.boundingBox())!.x)).toBe(Math.round((await next.boundingBox())!.x));
  await expect(next).toHaveCSS("opacity", "1");
  expect(await next.locator("img").evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
  await expect.poll(() => old.evaluate((node) => node.getAnimations().length)).toBe(0);
  await expect(old).toHaveCSS("transform", "none");

  // An accordion pushes what is below it, for longer than a press excuses.
  await page.getByText("Fit", { exact: true }).click();
  await page.waitForTimeout(900);
  expect(await shifts()).toEqual([]);
});

test("smooth scrolling: the wheel glides, the keyboard and links jump, overlays hold it", async ({ page, browser }) => {
  await page.setViewportSize(desktop);
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  const top = () => page.evaluate(() => Math.round(scrollY));
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(120);
  const early = await top();
  expect(early).toBeGreaterThan(0);
  expect(early).toBeLessThan(600);
  await expect.poll(top).toBe(600);

  // A key pressed during a glide wins.
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(60);
  await page.keyboard.press("Home");
  await expect.poll(top).toBe(0);
  await page.waitForTimeout(400);
  expect(await top()).toBe(0);

  await page.getByRole("button", { name: "Bag", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Your bag" })).toBeVisible();
  await page.mouse.move(200, 450);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(400);
  expect(await top()).toBe(0);
  await page.keyboard.press("Escape");
  await page.mouse.wheel(0, 300);
  await expect.poll(top).toBe(300);

  const context = await browser.newContext({ viewport: phone, isMobile: true, hasTouch: true });
  const touch = await context.newPage();
  await touch.goto("/", { waitUntil: "networkidle" });
  await expect(touch.locator("html")).not.toHaveClass(/\blenis\b/);
  await context.close();
});
