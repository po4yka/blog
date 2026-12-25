import { test, expect, type Page } from "@playwright/test";

// Local YYYY-MM-DD; the browser runs in the same time zone as the test.
const date = (daysAgo: number) => {
  const d = new Date(Date.now() - daysAgo * 86_400_000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

async function mockGitHub(page: Page) {
  await page.route("**/api/github/calendar", (r) =>
    r.fulfill({ json: [{ date: date(0), count: 3 }, { date: date(1), count: 1 }, { date: date(9), count: 1 }] }),
  );
}

test.describe("activity heatmap", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("every day is reachable by keyboard, with a readout and a hidden table", async ({ page }) => {
    await mockGitHub(page);
    await page.goto("/projects/");
    const section = page.locator('[data-section-name="activity-calendar"]');
    await section.scrollIntoViewIfNeeded();
    await expect(section).toContainText("GitHub contributions");
    await expect(section).toContainText("5 CONTRIBUTIONS · 3 DAYS ACTIVE");
    // The legend prints the counts behind each shade, and only the shades in use.
    await expect(section.locator("[data-legend] > span")).toHaveText(["Per day", "0", "1", "3"]);

    const grid = section.getByRole("group", { name: /Activity calendar/ });
    // The year scrolls inside the panel, starting at today.
    await expect.poll(() => grid.evaluate((el) => el.scrollLeft + el.clientWidth >= el.scrollWidth - 1)).toBe(true);
    await grid.focus();
    const readout = section.locator("[data-readout]");
    const live = section.locator("p[aria-live]");
    await expect(readout).toHaveText(/^[A-Z]{3} \d+ · 3 CONTRIBUTIONS$/);
    await page.keyboard.press("ArrowUp");
    await expect(readout).toHaveText(/ · 1 CONTRIBUTION$/);
    // Keyboard moves are announced through the live region; the visible readout is not live.
    await expect(live).toHaveText(/ · 1 CONTRIBUTION$/);
    await expect(readout).not.toHaveAttribute("aria-live", /.*/);
    await page.keyboard.press("Home");
    await expect(readout).toHaveText(/ · 0 CONTRIBUTIONS$/);
    // The cursor's column scrolls into view with it.
    const [box, cursor] = [(await grid.boundingBox())!, (await grid.locator("rect[stroke]").boundingBox())!];
    expect(cursor.x).toBeGreaterThanOrEqual(box.x - 2);
    expect(cursor.x + cursor.width).toBeLessThanOrEqual(box.x + box.width + 2);

    const table = section.locator(".sr-only table");
    await expect(table.locator("tbody tr")).toHaveCount(53);
    await expect(table.locator("caption")).toContainText("GitHub contributions");
    // The page itself never scrolls sideways.
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  });

  test("a failed fetch keeps the frame height and says the data is unavailable", async ({ page }) => {
    await page.route("**/api/github/**", (r) => r.abort());
    await page.goto("/projects/");
    const section = page.locator('[data-section-name="activity-calendar"]');
    await section.scrollIntoViewIfNeeded();
    const svg = section.locator("svg").first();
    const before = (await svg.boundingBox())!.height;
    await expect(section).toContainText("ACTIVITY UNAVAILABLE");
    expect((await svg.boundingBox())!.height).toBe(before);
    expect(before).toBeGreaterThan(100);
  });
});
