import { test, expect, type Page } from "@playwright/test";

const REPOS = [
  { name: "blog", stars: 0, language: "HTML", description: "Portfolio" },
  { name: "rust-skills", stars: 13, language: "Python", description: "Agent skills for production Rust" },
  { name: "RIPDPI", stars: 95, language: "Kotlin", description: "Android tool that bypasses DPI on the device. ".repeat(6) },
  { name: "llm-wiki-skills", stars: 7, language: "JavaScript", description: "" },
  { name: "ripdpi-vpn-deploy", stars: 5, language: "Python", description: "Layered IaC" },
].map((r) => ({ ...r, url: `https://github.com/po4yka/${r.name}`, topics: [] }));

const RELEASE = {
  repo: "RIPDPI",
  tagName: "v0.2.1",
  publishedAt: "2026-10-28T15:35:59Z",
  url: "https://github.com/po4yka/RIPDPI/releases/tag/v0.2.1",
  count: 14,
  hasMore: false,
  prerelease: false,
};

/** Answers the GitHub calls once `release` is called, so the loading frame can be measured first. */
async function mockGitHub(page: Page) {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/github/**", (r) => r.abort());
  await page.route("**/api/github/repos", async (r) => { await gate; await r.fulfill({ json: REPOS }); });
  await page.route("**/api/github/releases", async (r) => { await gate; await r.fulfill({ json: { RIPDPI: RELEASE, blog: null } }); });
  return release;
}

for (const viewport of [{ width: 375, height: 812 }, { width: 1280, height: 800 }]) {
  test.describe(`${viewport.width}px`, () => {
    test.use({ viewport });

    test("starred repositories sit above the project list without pushing it out of sight", async ({ page }) => {
      const release = await mockGitHub(page);
      await page.goto("/projects/");
      const panel = page.locator('[data-section-name="open-source"]');
      const firstProject = page.locator("main h2").first();
      const top = async () => (await firstProject.boundingBox())!.y;
      await expect(panel).toContainText("LOADING");
      const before = await top();

      release();
      const links = panel.getByRole("link");
      await expect(links).toHaveCount(4);
      // Most stars first, and each row links its repository.
      expect(await links.evaluateAll((els) => els.map((e) => e.getAttribute("href")))).toEqual(
        ["RIPDPI", "rust-skills", "llm-wiki-skills", "ripdpi-vpn-deploy"].map((n) => `https://github.com/po4yka/${n}`),
      );
      await expect(links.first()).toHaveAccessibleName(/^RIPDPI.*95 stars/);
      await expect(panel).toContainText("120 STARS · 5 REPOSITORIES");

      expect(await top()).toBe(before);
      expect(before).toBeLessThan(viewport.height * 0.75);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
    });
  });
}

test("a project entry leads with its name and shows platforms, year, status, stars and the latest release", async ({ page }) => {
  (await mockGitHub(page))();
  await page.goto("/projects/");
  const entry = page.locator("#ripdpi");
  await expect(entry.getByRole("heading", { level: 2 })).toHaveText("RIPDPI");
  await expect(entry).toContainText("Android · 2025 · Active");
  await expect(entry.getByRole("link", { name: /^po4yka\/RIPDPI\s*95 stars/ })).toHaveAttribute("href", "https://github.com/po4yka/RIPDPI");
  await expect(entry.getByRole("link", { name: /v0\.2\.1 · Oct 2026 · 14 releases/ })).toHaveAttribute("href", RELEASE.url);
  // Zero stars is not a fact worth a line.
  await expect(page.locator("#blog")).not.toContainText("0 stars");

  const size = (selector: string) => entry.locator(selector).first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(await size("p")).toBeGreaterThanOrEqual(14);
  expect(await size("h2")).toBeGreaterThan(await size("p + p"));
});

test("the calendar follows the project list", async ({ page }) => {
  await page.goto("/projects/");
  const y = (selector: string) => page.locator(selector).last().evaluate((el) => el.getBoundingClientRect().top);
  expect(await y('[data-section-name="activity-calendar"]')).toBeGreaterThan(await y("main h2"));
});

test("home rows show the name and the facts from the project data", async ({ page }) => {
  await page.goto("/");
  const row = page.locator('#projects a[href="/projects#ratatoskr"]');
  await expect(row.getByRole("heading", { level: 3 })).toHaveText("Ratatoskr");
  await expect(row).toContainText("Android, iOS, Backend, Web · 2025 · Active", { useInnerText: true });
  await expect(row.locator("svg")).toHaveCount(0);
});
