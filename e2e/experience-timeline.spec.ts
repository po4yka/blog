import { test, expect } from "@playwright/test";
import { roles } from "../src/data/experienceData";

for (const [width, locale] of [[375, "ru"], [1280, "en"]] as const) {
  test(`experience timeline at ${width}px (${locale}): one node per role on one rail, no overflow`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript((l) => localStorage.setItem("site_preferences", JSON.stringify({ state: { locale: l }, version: 3 })), locale);
    await page.goto("/experience/");
    await expect(page.locator("html")).toHaveAttribute("lang", locale);

    const roles = page.locator("main ol > li");
    const count = await roles.count();
    expect(count).toBeGreaterThan(3);
    const rail = (await page.locator("main ol").locator("xpath=preceding-sibling::span[1]").boundingBox())!;
    const railX = rail.x + rail.width / 2;
    for (let i = 0; i < count; i++) {
      const node = (await roles.nth(i).locator(":scope > div > span[aria-hidden='true']").first().boundingBox())!;
      expect(Math.abs(node.x + node.width / 2 - railX)).toBeLessThan(1);
    }
    // A role that is still running has a filled node; a past one is hollow.
    await expect(roles.first().locator("span[aria-hidden='true']").first()).toHaveClass(/bg-foreground/);
    await expect(roles.last().locator("span[aria-hidden='true']").first()).toHaveClass(/bg-background/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });

  test(`experience text at ${width}px (${locale}) is readable without zoom`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript((l) => localStorage.setItem("site_preferences", JSON.stringify({ state: { locale: l }, version: 3 })), locale);
    await page.goto("/experience/");
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await page.evaluate(() => document.fonts.ready);

    const text = await page.locator("main ol > li").evaluateAll((items) => {
      const size = (el: Element) => parseFloat(getComputedStyle(el).fontSize);
      // The longest rendered line of an element, in characters.
      const longestLine = (el: Element) => {
        const lines = new Map<number, number>();
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          for (let i = 0; i < node.textContent!.length; i++) {
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const rect = range.getClientRects()[0];
            if (rect?.width) lines.set(Math.round(rect.top), (lines.get(Math.round(rect.top)) ?? 0) + 1);
          }
        }
        return Math.max(0, ...lines.values());
      };
      const body = items.flatMap((item) => [...item.querySelectorAll("h2 ~ p:not(h2 + p), li")]);
      const all = items.flatMap((item) => [...item.querySelectorAll("p, h2, li, [data-tag]")]);
      return {
        title: Math.min(...items.map((item) => size(item.querySelector("h2")!))),
        company: Math.min(...items.map((item) => size(item.querySelector("h2 + p")!))),
        body: Math.min(...body.map(size)),
        smallest: Math.min(...all.map(size)),
        longest: Math.max(...body.map(longestLine)),
      };
    });
    expect(text.title).toBeGreaterThan(text.body);
    expect(text.company).toBeGreaterThanOrEqual(text.body);
    expect(text.body).toBeGreaterThanOrEqual(14);
    expect(text.smallest).toBeGreaterThanOrEqual(13);
    expect(text.longest).toBeLessThanOrEqual(70);
  });
}

test("the home experience section stays a short summary of the full page", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#experience");
  await expect(section.getByRole("link", { name: /Full work history/ })).toHaveAttribute("href", "/experience");
  await expect(section).not.toContainText(roles[0]!.description);
  await expect(section).toContainText(roles[0]!.summary!);
  await expect(section).not.toContainText(roles[3]!.company);
  const sizes = await section.locator(".col-body p, .col-body a").evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).fontSize)));
  expect(sizes.length).toBeGreaterThan(0);
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(14);
});
