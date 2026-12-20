import { expect, test, type Page } from "@playwright/test";
import { blogPostsMeta } from "../src/data/blogMeta";
import { CONTACT_EMAIL } from "../src/lib/constants";

const slug = "rag-breaks-earlier-than-people-think";
const article = `/blog/ru/${slug}`;

async function ready(page: Page, url: string) {
  await page.goto(url);
  await expect(page.locator('astro-island[component-url*="/Nav."]')).not.toHaveAttribute("ssr");
}

async function palette(page: Page, text: string) {
  await page.keyboard.press("Control+k");
  const input = page.getByRole("combobox");
  await expect(input).toBeFocused();
  await input.fill(text);
  return input;
}

test.beforeEach(async ({ page }) => {
  await page.route("**/api/github/**", (r) => r.abort());
});

test("blocked storage keeps preferences usable and failed sign-in discovery offers a retry", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    for (const name of ["localStorage", "sessionStorage"]) {
      Object.defineProperty(window, name, { get() { throw new DOMException("Blocked", "SecurityError"); } });
    }
  });
  await ready(page, "/settings");
  await expect(page.getByText(/preferences will reset/i)).toBeVisible();
  await page.locator("main").getByRole("button", { name: /^dark$/i }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "projects" }).click();
  await expect(page).toHaveURL(/\/projects\/?$/);
  await expect(page.locator("html")).toHaveClass(/dark/);
  let calls = 0;
  await page.route("**/api/auth/passkey/status", (r) => ++calls === 1
    ? r.fulfill({ status: 503 })
    : r.fulfill({ json: { hasPasskey: false, allowPassword: true } }));
  await page.goto("/admin/login");
  await expect(page.getByRole("alert")).toContainText("Could not load sign-in methods");
  await expect(page.locator("body")).not.toContainText(/AUTH · READY|none registered|fallback on/);
  await expect(page.locator("#password-input")).toHaveCount(0);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator("#password-input")).toBeVisible();
  expect(errors).toEqual([]);
});

test("unconfirmed sign-out locks the admin and retries before showing the sign-in form", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("admin_authenticated", "1"));
  await page.route("**/api/admin/**", (r) => r.fulfill({ json: [] }));
  // Same IDs and deliberately different titles can only establish identifier parity.
  await page.route("**/api/admin/posts", (r) => r.fulfill({
    json: blogPostsMeta.filter((p) => p.lang === "en").map((p) => ({ ...p, title: "Changed title" })),
  }));
  await page.route("**/api/auth/passkey/status", (r) => r.fulfill({ json: { hasPasskey: false, allowPassword: true } }));
  let calls = 0;
  await page.route("**/api/auth/logout", (r) => ++calls === 1 ? r.fulfill({ status: 503 }) : r.fulfill({ json: { ok: true } }));
  await page.goto("/admin");
  await expect(page.getByText("IDs match", { exact: true })).toBeVisible();
  await expect(page.locator("#admin-main")).not.toContainText("in sync");
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("session may still be active");
  expect(await page.evaluate(() => sessionStorage.getItem("admin_authenticated"))).toBeNull();
  await expect(page.locator("#admin-main")).toHaveCount(0);
  await page.getByRole("button", { name: "Retry sign-out" }).click();
  await expect(page.locator("#password-input")).toBeVisible();
  expect(calls).toBe(2);
});

test("the mobile menu scrolls to the language buttons in landscape", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 320 });
  await ready(page, "/");
  const trigger = page.locator('[aria-controls="mobile-menu"]');
  await trigger.click();
  const language = page.locator("#mobile-menu").getByRole("button", { name: "RU", exact: true });
  await language.scrollIntoViewIfNeeded();
  await expect(language).toBeInViewport({ ratio: 0.99 });
  await language.click();
  await expect(page.locator("html")).toHaveAttribute("data-locale", "ru");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("a denied clipboard write never reports success", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", {
    value: { writeText: async () => { throw new DOMException("Denied", "NotAllowedError"); } },
  }));
  await ready(page, "/projects");
  const cmd = page.locator("main [data-cmd-text]").first();
  await expect(cmd).toHaveText("ls projects");
  await cmd.click();
  await expect(page.locator("#sr-announcer")).toHaveText("Copy failed");
  await (await palette(page, "Copy email")).press("Enter");
  await expect(page.getByRole("dialog")).toContainText("Copy the address manually");
  await expect(page.getByRole("dialog")).not.toContainText(/copied/i);
  await page.keyboard.press("Escape");
  await ready(page, article);
  await page.locator("article .no-print button").first().click();
  await expect(page.locator("article .no-print")).toContainText("Скопируйте ссылку вручную");
  expect(errors).toEqual([]);
});

test("palette separates projects from pages and follows the selected translation", async ({ page }) => {
  await ready(page, "/");
  const input = await palette(page, "jump");
  await expect(page.getByRole("option").first()).toBeVisible();
  expect((await page.getByRole("option").allInnerTexts()).join(" ")).not.toMatch(/[а-яё]/i);
  await input.fill("po4yka.dev");
  await expect(page.getByRole("option").filter({ hasText: "open projects/blog" })).toBeVisible();
  await input.fill("ratatoskr");
  await input.press("Enter");
  await expect(page).toHaveURL(/\/projects\/?#ratatoskr$/);
  await expect(page.locator("#ratatoskr")).toBeInViewport();
  await ready(page, article);
  await (await palette(page, "Language: EN")).press("Enter");
  await expect(page).toHaveURL(new RegExp(`/blog/${slug}/?$`));
});

test("a filter intersection survives reload and history, and unknown tags cannot widen the page", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await ready(page, "/blog?source=reader");
  const network = page.getByRole("button", { name: "Networking", exact: true });
  await network.click();
  await page.getByRole("button", { name: "#RAG", exact: true }).click();
  const clear = page.getByRole("button", { name: "Clear filters", exact: true });
  await expect(clear).toBeVisible();
  expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({ source: "reader", category: "Networking", tag: "RAG" });
  await page.reload();
  await expect(clear).toBeVisible();
  await clear.click();
  await expect(page).toHaveURL(/\/blog\/?\?source=reader$/);
  await page.goBack();
  await expect(clear).toBeVisible();
  await ready(page, "/blog?tag=" + "x".repeat(120));
  await expect(page.locator("main .cover-strip").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test("the Russian index renders its own language without scripts", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto("/blog/ru");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Посты");
    await expect(page.getByRole("button", { name: "Все", exact: true })).toBeVisible();
    await expect(page.locator("main")).toContainText(/июн 2026/i);
    await expect(page.locator("main")).not.toContainText("Networking");
  } finally {
    await page.close();
  }
});

for (const width of [320, 375]) {
  test(`separate touch targets and bounded terminal output at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await ready(page, article);
    for (const selector of [".post-cover nav a", "article .no-print button"]) {
      const boxes = await page.locator(selector).evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
      expect(boxes.length).toBeGreaterThan(1);
      for (const [i, a] of boxes.entries()) {
        expect(a.height).toBeGreaterThanOrEqual(44);
        expect(a.width).toBeGreaterThanOrEqual(44);
        for (const b of boxes.slice(i + 1)) {
          expect(a.bottom <= b.top || b.bottom <= a.top || a.right <= b.left || b.right <= a.left).toBe(true);
        }
      }
    }
    await ready(page, "/");
    await expect(page.locator("#projects [data-decode=hover]").first()).toBeHidden();
    const ctas = page.locator("[data-umami-event=hero-cta]:visible");
    await expect(ctas).toHaveCount(3);
    await page.evaluate(() => document.fonts.ready);
    expect(await ctas.evaluateAll((els) => new Set(els.map((el) => el.getBoundingClientRect().top)).size)).toBe(1);
    const input = page.locator("#terminal-input");
    await input.scrollIntoViewIfNeeded();
    await expect(input.locator("xpath=ancestor::astro-island").first()).not.toHaveAttribute("ssr");
    for (const command of ["ls projects", "ls posts", "grep Kotlin projects", "echo " + "x".repeat(140)]) {
      await input.fill(command);
      await input.press("Enter");
      await expect(input).toHaveValue("");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}

test("the last scroll frame clears the saved reading position", async ({ page }) => {
  await ready(page, article);
  const key = `read:ru/${slug}`;
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight * 0.4, behavior: "instant" }));
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), key)).not.toBeNull();
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), key)).toBeNull();
  await expect(page.locator("main")).toContainText("(END)");
});

test("feed authors and sitemap modification dates agree with published content", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap-0.xml")).text();
  expect(sitemap).not.toContain("<loc>https://po4yka.dev/</loc><lastmod>");
  for (const lang of ["en", "ru"]) {
    const feed = await (await request.get(lang === "ru" ? "/rss.ru.xml" : "/rss.xml")).text();
    const posts = blogPostsMeta.filter((p) => p.lang === lang);
    expect(feed.split(`<author>${CONTACT_EMAIL} (`).length - 1).toBe(posts.length);
    for (const post of posts) {
      const path = `/blog/${lang === "ru" ? "ru/" : ""}${post.slug}`;
      expect(sitemap).toContain(`${path}</loc><lastmod>${post.isoDateModified ?? post.isoDate}`);
    }
  }
});

test("technical details and work history follow the chosen language", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("site_preferences", JSON.stringify({ state: { locale: "ru" }, version: 4 })));
  await ready(page, "/projects");
  const detail = page.locator("#blog details");
  await expect(detail).not.toHaveAttribute("open");
  await detail.getByText("Технические подробности").click();
  await expect(detail).toContainText("Каждую языковую версию");
  await expect(page.locator("#blog a[href*=github]").last()).toBeVisible();
  await ready(page, "/experience");
  await expect(page.getByRole("heading", { name: "Инженер по ИИ" })).toBeVisible();
  await expect(page.locator("main")).toContainText("ноя 2022");
  await expect(page.locator("main")).toContainText("задачи между группами");
});

test("sampled activity, one-day counts and release pagination stay explicit", async ({ page }) => {
  const date = new Date().toISOString().slice(0, 10);
  await page.route("**/api/github/events", (r) => r.fulfill({
    json: { buckets: [100], dates: [date], truncated: true, total: 100, latest: null },
  }));
  await page.route("**/api/github/latest-release", (r) => r.fulfill({ status: 503 }));
  await page.route("**/api/github/releases", (r) => r.fulfill({
    json: { RIPDPI: { repo: "RIPDPI", tagName: "v2", publishedAt: date, url: "https://github.com/po4yka/RIPDPI/releases", count: 100, hasMore: true } },
  }));
  await ready(page, "/");
  const hero = page.locator('[data-section-name="hero"]');
  const group = hero.getByRole("group", { name: /Public GitHub events/ });
  await group.scrollIntoViewIfNeeded();
  await expect(hero).toContainText("LATEST 100 EVENTS");
  await expect(hero).not.toContainText("AVG");
  await expect(hero).toContainText("RELEASES UNAVAILABLE");
  await group.focus();
  await page.keyboard.press("Home");
  await expect(hero).toContainText("100+ EVENTS");
  await ready(page, "/projects");
  await expect(page.locator("#ripdpi")).toContainText("100+ releases");
});

test("the empty activity chart reports a zero peak", async ({ page }) => {
  await page.route("**/api/github/events", (r) => r.fulfill({
    json: { buckets: [0, 0], dates: ["2026-06-01", "2026-06-02"], truncated: false, total: 0, latest: null },
  }));
  await ready(page, "/");
  const hero = page.locator('[data-section-name="hero"]');
  await hero.getByRole("group", { name: /Public GitHub events/ }).scrollIntoViewIfNeeded();
  await expect(hero).toContainText("PEAK 0");
});
