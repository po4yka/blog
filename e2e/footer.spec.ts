import { test, expect } from "@playwright/test";

for (const [locale, feed] of [["en", "/rss.xml"], ["ru", "/rss.ru.xml"]] as const) {
  test(`the footer links to the ${locale} feed`, async ({ page, request }) => {
    await page.addInitScript(
      (value) => localStorage.setItem("site_preferences", JSON.stringify({ state: { locale: value }, version: 4 })),
      locale,
    );
    await page.goto("/settings/");
    const rss = page.locator("footer").getByRole("link", { name: "RSS", exact: true });
    await expect(rss).toHaveCount(1);
    await expect(rss).toHaveAttribute("href", feed);
    const response = await request.get(feed);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain("<rss");
  });
}

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test("every footer link has a 44px touch target", async ({ page }) => {
    await page.goto("/settings/");
    const links = page.locator("footer a:visible");
    await expect(links).toHaveCount(4);
    // The hit-44 overlay counts: it is what a finger reaches on the short RSS label.
    const targets = await links.evaluateAll((els) =>
      els.map((el) => {
        const box = el.getBoundingClientRect();
        const overlay = getComputedStyle(el, "::after");
        return {
          width: Math.max(box.width, parseFloat(overlay.width) || 0),
          height: Math.max(box.height, parseFloat(overlay.height) || 0),
        };
      }),
    );
    for (const target of targets) {
      expect(target.width).toBeGreaterThanOrEqual(44);
      expect(target.height).toBeGreaterThanOrEqual(44);
    }
  });
});
