import { test, expect } from "@playwright/test";

test("the 404 static HTML lists every real route, post and project", async ({ request }) => {
  const res = await request.get("/no-such-page-at-all/");
  expect(res.status()).toBe(404);
  const html = await res.text();
  for (const href of ["/projects/", "/experience/", "/blog/", "/changelog/", "/blog/rag-breaks-earlier-than-people-think/", "/blog/ru/network-isnt-broken-just-here/"]) {
    expect(html).toContain(`href="${href}"`);
  }
  expect(html).toMatch(/href="\/projects\/#[\w-]+"/);
});

test("the 404 static HTML names the problem once in each language", async ({ request }) => {
  const html = await (await request.get("/no-such-page-at-all/")).text();
  const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
  expect(main.match(/<h1[\s>]/g)).toHaveLength(1);
  // The island props hold route data only, so each phrase is rendered text.
  expect(main.match(/not found/gi)).toHaveLength(1);
  expect(main.match(/не найден/gi)).toHaveLength(1);
});

test("the 404 page reads in Russian for a Russian visitor", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("site_preferences", JSON.stringify({ state: { locale: "ru" }, version: 4 })));
  await page.goto("/no-such-page-at-all/");
  await expect(page.getByRole("heading", { level: 1, name: "Страница не найдена", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "На главную", exact: true })).toHaveAttribute("href", "/");
  await expect(page.getByRole("heading", { name: "Статьи", exact: true })).toBeVisible();
  await expect(page.locator("main").getByText("Page not found")).toBeHidden();
});

test("a near-miss path puts the closest real route first", async ({ page }) => {
  const res = await page.goto("/blog/rag-breaks/");
  expect(res?.status()).toBe(404);
  const closest = page.locator("section", { has: page.getByRole("heading", { name: "Closest match" }) });
  await expect(closest.getByRole("link").first()).toHaveAttribute("href", "/blog/rag-breaks-earlier-than-people-think/");
  await expect(page.getByText(/^\/blog\/rag-breaks\/?$/)).toBeVisible();
});

test("an unrelated path suggests nothing and still offers the way home", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/wp-admin/setup.php");
  await expect(page.getByText("/wp-admin/setup.php", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Closest match" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Go home", exact: true })).toBeVisible();
  // Each group heading is set apart from its list, and every link is a full touch target.
  for (const name of ["Pages", "Posts", "Projects"]) {
    const group = page.locator("main section", { has: page.getByRole("heading", { name, exact: true }) });
    const heading = (await group.getByRole("heading").boundingBox())!;
    const list = (await group.getByRole("list").boundingBox())!;
    expect(list.y - (heading.y + heading.height)).toBeGreaterThanOrEqual(8);
    const heights = await group.getByRole("link").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    for (const height of heights) expect(height).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});
