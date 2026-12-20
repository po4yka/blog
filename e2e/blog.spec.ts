import { test, expect } from "@playwright/test";

test.describe("Blog list page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/blog");
    // The server already renders the buttons. Wait for their click handlers.
    await expect(page.locator('astro-island[component-url*="BlogListIsland"]')).not.toHaveAttribute("ssr");
  });

  test("shows blog posts when published", async ({ page }) => {
    // At least one post should be visible
    await expect(page.locator("a[href*='/blog/']").first()).toBeVisible();
  });

  test("category filter buttons are available", async ({ page }) => {
    await expect(page.getByRole("button", { name: "All" })).toBeVisible();
  });

  test("a quick tag click still works while category results update", async ({ page }) => {
    await page.evaluate(() => document.fonts.ready);
    // Keep both controls in view without scrolling, even as more posts are published.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: 1280, height });
    const tag = page.getByRole("button", { name: "#RAG", exact: true });
    const excludedPost = page.getByRole("link", { name: /RAG breaks earlier/ });
    await expect(excludedPost).toBeVisible();

    await page.getByRole("button", { name: "Networking", exact: true }).click();
    // Press where the tag is now. A locator click could follow a moving target.
    const box = await tag.boundingBox();
    if (!box) throw new Error("Missing #RAG button");
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect(excludedPost).toHaveCount(0);
    await page.mouse.up();

    await expect(tag).toHaveAttribute("aria-pressed", "true");
    expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({ category: "Networking", tag: "RAG" });
    await expect(page.getByRole("button", { name: "Clear filters" })).toBeVisible();
  });
});

test.describe("Blog post structure", () => {
  const POST = "/blog/rag-breaks-earlier-than-people-think/";

  test("keeps article > header > h1 + time in the static HTML", async ({ page, request }) => {
    // No JavaScript: this is what crawlers see.
    const html = await (await request.get(POST)).text();
    expect(html).toMatch(/<article[^>]*>\s*<header[^>]*>\s*<h1/);

    await page.goto(POST);
    await expect(page.locator("article > header > h1")).toHaveCount(1);
    await expect(page.locator("article > header time[datetime]").first()).toBeAttached();
  });
});
