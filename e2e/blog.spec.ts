import { test, expect } from "@playwright/test";
import { blogPostsMeta } from "../src/data/blogMeta";
import { FILTERS_SHOWN } from "./helpers/blog-filters";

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

  test("the filters show only when there are enough posts to need them", async ({ page }) => {
    await expect(page.getByRole("group", { name: "Filter by category" })).toHaveCount(FILTERS_SHOWN ? 1 : 0);
    await expect(page.getByRole("button", { name: "#RAG", exact: true })).toHaveCount(FILTERS_SHOWN ? 1 : 0);
  });

  test("a quick tag click still works while category results update", async ({ page }) => {
    test.skip(!FILTERS_SHOWN, "the list has too few posts to show its filters");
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

for (const [lang, path, feed, name, category, all] of [
  ["en", "/blog", "/rss.xml", "RSS feed", "Networking", "All"],
  ["ru", "/blog/ru", "/rss.ru.xml", "RSS-лента", "Сети", "Все"],
] as const) {
  test(`${path} shows whole summaries, its own feed and the filter of a category link`, async ({ page, request }) => {
    const posts = blogPostsMeta.filter((p) => p.lang === lang);
    await page.goto(`${path}?category=Networking`);
    await expect(page.locator("main li h2")).toHaveCount(posts.filter((p) => p.category === "Networking").length);
    // The chip of the category, or "All" once the list shows its controls.
    await page.getByRole("button", { name: FILTERS_SHOWN ? all : new RegExp(`: ${category}$`), exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}/?$`));
    await expect(page.locator("main li h2")).toHaveCount(posts.length);

    for (const post of posts) {
      const summary = page.getByText(post.summary, { exact: true });
      await expect(summary).toBeVisible();
      expect(await summary.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(0);
    }

    const link = page.locator("main").getByRole("link", { name, exact: true });
    await expect(link).toHaveAttribute("href", feed);
    expect((await request.get(feed)).status()).toBe(200);
  });
}

for (const { slug, lang } of blogPostsMeta) {
  const path = lang === "ru" ? `/blog/ru/${slug}/` : `/blog/${slug}/`;

  // The page shows its text first: the first paragraph starts on the first screen, above the fixed bottom bar.
  for (const [width, height, share] of [[375, 812, 1], [1280, 900, 0.75]] as const) {
    test(`${path} shows article text on the first ${width}x${height} screen`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const { firstLine, limit } = await page.evaluate(() => {
        const p = document.querySelector(".prose-blog p")!;
        const bar = document.querySelector(".mobile-toc-bar")?.getBoundingClientRect();
        return {
          firstLine: p.getBoundingClientRect().top + parseFloat(getComputedStyle(p).lineHeight),
          limit: bar && bar.height > 0 ? bar.top : window.innerHeight,
        };
      });
      expect(firstLine).toBeLessThanOrEqual(limit * share);
    });
  }

  test(`${path} has a social card`, async ({ request }) => {
    const og = await request.get(`/og/${lang}-${slug}.png`);
    expect(og.status()).toBe(200);
    expect(og.headers()["content-type"]).toContain("image/png");
  });
}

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
