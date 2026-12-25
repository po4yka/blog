import { test, expect, type Page } from "@playwright/test";

const ISLAND = 'astro-island[component-url*="ChangelogIsland"]';
const entries = (page: Page) => page.locator(`${ISLAND} ol ul > li`);
const months = (page: Page) => page.locator(`${ISLAND} details`);

async function open(page: Page, path = "/changelog/") {
  await page.goto(path);
  await expect(page.locator(ISLAND)).not.toHaveAttribute("ssr", { timeout: 10_000 });
}

test("the static changelog has every entry, and the filter narrows it by type", async ({ page, request }) => {
  const html = await (await request.get("/changelog/")).text();
  // The build facts above the releases have the one other commit link.
  const staticCount = (html.match(/github\.com\/po4yka\/blog\/commit\//g) ?? []).length - 1;
  expect(staticCount).toBeGreaterThan(0);

  await page.setViewportSize({ width: 375, height: 900 });
  await open(page);
  const group = page.getByRole("group", { name: "Filter by change type" });
  await expect(group.getByRole("button", { name: /^all/ })).toHaveAttribute("aria-pressed", "true");
  const total = await entries(page).count();
  expect(total).toBe(staticCount);

  const fix = group.getByRole("button", { name: /^fix/ });
  const fixCount = Number(await fix.locator("span").innerText());
  await fix.click();
  await expect(fix).toHaveAttribute("aria-pressed", "true");
  await expect(entries(page)).toHaveCount(fixCount);
  const tags = await entries(page).locator(":scope > :first-child").allInnerTexts();
  expect(new Set(tags.map((s) => s.trim().toLowerCase()))).toEqual(new Set(["fix"]));
  await expect(page.locator("p[aria-live]")).toContainText(`${fixCount} / ${total}`);

  // Every match is on screen, every release still shown has one, and the page does not overflow.
  for (const entry of await entries(page).all()) await expect(entry).toBeVisible();
  for (const release of await page.locator(`${ISLAND} ol > li[id]`).all()) {
    expect(await release.locator("ul > li").count()).toBeGreaterThan(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);

  await group.getByRole("button", { name: /^all/ }).click();
  await expect(entries(page)).toHaveCount(total);
});

test("the newest releases are open, older months are closed, and their counts are real", async ({ page }) => {
  await open(page);
  await expect(entries(page).first()).toBeVisible();
  expect(await months(page).count()).toBeGreaterThan(0);
  for (const month of await months(page).all()) {
    await expect(month).not.toHaveAttribute("open");
    const label = await month.locator("summary").innerText();
    const [releases, items] = [...label.matchAll(/(\d+) (?:release|entr)/gi)].map((m) => Number(m[1]));
    expect(await month.locator("ol > li[id]").count()).toBe(releases);
    expect(await month.locator("ul > li").count()).toBe(items);
  }

  // A filter opens each month that has a match; a second filter opens one the visitor closed.
  const group = page.getByRole("group", { name: "Filter by change type" });
  await group.getByRole("button", { name: /^feat/ }).click();
  await expect(page.locator(`${ISLAND} details:not([open])`)).toHaveCount(0);
  await months(page).first().locator("summary").click();
  await group.getByRole("button", { name: /^fix/ }).click();
  await expect(page.locator(`${ISLAND} details:not([open])`)).toHaveCount(0);
  await group.getByRole("button", { name: /^all/ }).click();
  await expect(page.locator(`${ISLAND} details[open]`)).toHaveCount(0);
});

test("a link to a release in a closed month opens that month, and hydration keeps it open", async ({ page, request }) => {
  const html = await (await request.get("/changelog/")).text();
  const id = [...html.matchAll(/<li id="(\d{4}\.\d{2}\.\d{2})"/g)].at(-1)![1]!;
  await open(page, `/changelog/#${id}`);
  const release = page.locator(`[id="${id}"]`);
  await expect(release).toBeInViewport();
  await expect(page.locator(`${ISLAND} details[open]`)).toHaveCount(1);
});

for (const width of [375, 1280]) {
  for (const locale of ["en", "ru"]) {
    test(`at ${width}px in ${locale} the diagram is one click from the top`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript((l) => localStorage.setItem("site_preferences", JSON.stringify({ state: { locale: l }, version: 4 })), locale);
      await open(page);
      await expect(page.locator("html")).toHaveAttribute("data-locale", locale);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

      const link = page.locator('main a[href="#architecture"]');
      await expect(link).toBeInViewport();
      const summary = (await months(page).first().locator("summary").boundingBox())!;
      expect(summary.height).toBeGreaterThanOrEqual(44);
      await link.click();
      await expect(page.locator("#architecture-heading")).toBeInViewport();
    });
  }
}
