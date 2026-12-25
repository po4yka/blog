import { test, expect } from "@playwright/test";

const POST = "/blog/rag-breaks-earlier-than-people-think/";
const PAGES = ["/", "/projects/", "/experience/", "/blog/", POST, "/blog/ru/", "/settings/", "/privacy/", "/changelog/"];

test.describe("no horizontal overflow", () => {
  for (const width of [320, 375, 1280]) {
    test(`at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const path of PAGES) {
        await page.goto(path);
        const { scrollWidth, innerWidth } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(scrollWidth, `${path} at ${width}px`).toBeLessThanOrEqual(innerWidth);
      }
    });
  }
});
