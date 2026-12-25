import { expect, test } from "@playwright/test";

// The first screen says who the author is and shows the start of the post list.
for (const { width, height } of [{ width: 1280, height: 900 }, { width: 375, height: 812 }]) {
  for (const locale of ["en", "ru"] as const) {
    test(`first screen at ${width}x${height} in ${locale} has the intro, the contacts and the first post`, async ({ page }) => {
      await page.addInitScript(
        (l) => localStorage.setItem("site_preferences", JSON.stringify({ state: { locale: l }, version: 4 })),
        locale,
      );
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-locale", locale);
      await page.evaluate(() => document.fonts.ready);

      await expect(page.locator("h1")).toBeInViewport({ ratio: 1 });
      const contacts = page.locator("[data-umami-event=hero-cta]");
      await expect(contacts).toHaveCount(4);
      for (const contact of await contacts.all()) await expect(contact).toBeInViewport({ ratio: 1 });
      await expect(page.locator('[data-section-name="blog"] h3:visible').first()).toBeInViewport({ ratio: 1 });
    });
  }
}

test("the home page is static: section order, no island, no GitHub request", async ({ page }) => {
  const github: string[] = [];
  page.on("request", (r) => {
    if (/\/api\/github\/|api\.github\.com/.test(r.url())) github.push(r.url());
  });
  await page.goto("/");
  const sections = page.locator("main [data-section-name]");
  expect(await sections.evaluateAll((els) => els.map((el) => el.getAttribute("data-section-name")))).toEqual([
    "hero",
    "blog",
    "projects",
    "experience",
  ]);
  await expect(sections.locator("astro-island")).toHaveCount(0);
  await sections.last().scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  expect(github).toEqual([]);
});
