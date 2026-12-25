import { test, expect, type Page } from "@playwright/test";
import { installVtRecorder, readVt, readVtCalls, supportsVt } from "./helpers/viewTransitions";

test.describe("navigation", () => {
  // Each link gets its own test budget. On WebKit five valid transitions can
  // exhaust the shared timeout before the final click on Home.
  for (const [from, name, to, title] of [
    ["/", "blog", "/blog", "Blog — Nikita Pochaev"],
    ["/blog", "projects", "/projects", "Projects — Nikita Pochaev"],
    ["/projects", "experience", "/experience", "Experience — Nikita Pochaev"],
    ["/experience", "settings", "/settings", "Settings — Nikita Pochaev"],
    ["/settings", "home", "/", "Nikita Pochaev — AI Engineer & Senior Android Developer"],
  ] as const) {
    test(`primary link from ${from} to ${to}`, async ({ page }) => {
      await page.goto(from, { waitUntil: "domcontentloaded" });
      const nav = page.getByRole("navigation", { name: "Primary" });
      await expect(nav).toBeVisible();
      await expect(nav.getByRole("link", { name: "po4yka", exact: true })).toBeVisible();
      const current = nav.locator('a[aria-current="page"]');
      await expect(current).toHaveAttribute("href", from);

      await nav.getByRole("link", { name, exact: true }).click();
      await expect(page).toHaveURL(to);
      await expect(page).toHaveTitle(title);
      await expect(current).toHaveAttribute("href", to);
    });
  }

  test("navigation before hydration shows the new route in the menu and status line", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error" && /hydration|React error #418/i.test(message.text())) errors.push(message.text());
    });
    const release = Promise.withResolvers<void>();
    await page.route(/\/_astro\/(Nav|StatusLine)\.[^/]+\.js$/, async (route) => {
      await release.promise;
      await route.continue();
    });
    const nav = page.getByRole("navigation", { name: "Primary" });
    const current = nav.locator('a[aria-current="page"]');
    const status = page.locator('astro-island[component-url*="/StatusLine."]');
    const pending = page.locator('astro-island[ssr]').filter({ has: page.locator("nav") });
    try {
      await page.goto("/projects", { waitUntil: "domcontentloaded" });
      await expect(pending).toHaveCount(1);
      await expect(status).toHaveAttribute("ssr", "");
      await nav.getByRole("link", { name: "experience", exact: true }).click();
      await expect(page).toHaveURL("/experience");
      await expect(current).toHaveText("experience");
      await expect(status).toContainText("~/experience");
    } finally {
      release.resolve();
    }
    await expect(pending).toHaveCount(0);
    await expect(status).not.toHaveAttribute("ssr");
    await nav.getByRole("link", { name: "settings", exact: true }).click();
    await expect(page).toHaveURL("/settings");
    await expect(current).toHaveText("settings");
    await expect(status).toContainText("~/settings");
    expect(errors).toEqual([]);
  });

  test("the active link follows the page when the return home is slow", async ({ page }) => {
    await page.goto("/experience", { waitUntil: "domcontentloaded" });
    const nav = page.getByRole("navigation", { name: "Primary" });
    const current = nav.locator('a[aria-current="page"]');
    await nav.getByRole("link", { name: "settings", exact: true }).click();
    await expect(page).toHaveURL("/settings");
    await expect(current).toHaveText("settings");

    const home = new URL("/", page.url()).href;
    const release = Promise.withResolvers<void>();
    await page.route(home, async (route) => {
      await release.promise;
      await route.continue();
    }, { times: 1 });
    try {
      await Promise.all([
        page.waitForRequest(home),
        nav.getByRole("link", { name: "home", exact: true }).click(),
      ]);
      await expect(page).toHaveURL("/settings");
      await expect(current).toHaveText("settings");
    } finally {
      release.resolve();
    }
    await expect(page).toHaveURL("/");
    await expect(current).toHaveText("home");
    await expect(page.getByRole("heading", { level: 1, name: "Nikita Pochaev" })).toBeVisible();
  });

  test("browser back button works after navigation", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Nikita Pochaev/);

    // Navigate to blog
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "blog" }).click();
    await expect(page).toHaveURL(/\/blog\/?$/);

    // Navigate to projects
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "projects" }).click();
    await expect(page).toHaveURL(/\/projects\/?$/);

    // Go back to blog list
    await page.goBack();
    await expect(page).toHaveURL(/\/blog\/?$/);

    // Go back to homepage
    await page.goBack();
    await expect(page).toHaveURL("/");
  });
});

const STORAGE_KEY = "site_preferences";
const listRow = (page: Page) => page.locator("a:has(h2.display-serif)").first();

/** Open the first blog post from the list and return its slug. */
async function openFirstPost(page: Page): Promise<string> {
  await page.goto("/blog/");
  await page.getByRole("button", { name: "All" }).waitFor({ state: "visible" });
  const href = (await listRow(page).getAttribute("href")) ?? "";
  await listRow(page).click();
  await page.waitForURL((url) => url.pathname.replace(/\/$/, "") === href.replace(/\/$/, ""));
  await expect(page.locator("article > header > h1")).toBeVisible();
  return href.replace(/\/$/, "").split("/").pop() ?? "";
}

test.describe("page transitions", () => {
  test.beforeEach(async ({ page }) => {
    await installVtRecorder(page);
  });

  test("list to post runs the root, title and body transitions within 300 ms", async ({ page }) => {
    const slug = await openFirstPost(page);
    // Without the API, openFirstPost completing is the whole fallback check.
    if (!(await supportsVt(page))) return;
    await expect.poll(async () => (await readVt(page)).length).toBeGreaterThan(0);
    const anims = await readVt(page);
    const pseudos = anims.map((a) => a.pseudo);
    expect(slug).not.toBe("");
    // Read the name the page really uses, so the test does not copy the naming rule.
    const titleName = await page.locator("article > header > h1").evaluate((el) => getComputedStyle(el).viewTransitionName);
    expect(pseudos).toContain(`::view-transition-group(${titleName})`);
    expect(pseudos).toContain("::view-transition-group(root)");
    // blog-content exists only on the post page, so it has a new image and no group.
    expect(pseudos).toContain("::view-transition-new(blog-content)");
    for (const a of anims) expect(Number(a.duration) + a.delay).toBeLessThanOrEqual(300);
  });

  // Named transition:persist keeps the island node across navigations; Astro passes the new props
  // (an unnamed persist hashes the props, so islands with a `pathname` prop used to remount).
  test("persisted islands keep their node and take the new route", async ({ page }) => {
    await page.goto("/blog/");
    await page.getByRole("button", { name: "All" }).waitFor({ state: "visible" });
    await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
    await page.evaluate(() => {
      const w = window as unknown as Record<string, Element | null>;
      w.__nav = document.querySelector("nav");
      w.__status = document.querySelector("astro-island[component-url*='StatusLine']");
      w.__footer = document.querySelector("footer");
    });
    const href = (await listRow(page).getAttribute("href")) ?? "";
    await listRow(page).click();
    await expect(page.locator("article > header > h1")).toBeVisible();
    const same = await page.evaluate(() => {
      const w = window as unknown as Record<string, Element | null>;
      return {
        nav: w.__nav === document.querySelector("nav"),
        status: w.__status === document.querySelector("astro-island[component-url*='StatusLine']"),
        footer: w.__footer === document.querySelector("footer"),
      };
    });
    expect(same).toEqual({ nav: true, status: true, footer: true });
    // The kept StatusLine shows the new path, so the props did reach it.
    const path = href.replace(/\/$/, "");
    await expect(page.locator("astro-island[component-url*='StatusLine']")).toContainText(path.split("/").pop() ?? "");
  });

  test("view-transition-name is unique on both blog lists", async ({ page }) => {
    for (const path of ["/blog/", "/blog/ru/"]) {
      await page.goto(path);
      const names = await page.evaluate(() =>
        [...document.querySelectorAll("*")]
          .map((el) => getComputedStyle(el).viewTransitionName)
          .filter((n) => n && n !== "none"),
      );
      expect(names.length).toBeGreaterThan(0);
      expect(new Set(names).size).toBe(names.length);
    }
  });

  test.describe("OS reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("list to post runs no view-transition animation", async ({ page }) => {
      await openFirstPost(page);
      await page.waitForTimeout(400);
      if (await supportsVt(page)) expect(await readVtCalls(page)).toBeGreaterThan(0);
      expect((await readVt(page)).filter((a) => a.name !== "none")).toEqual([]);
    });
  });

  test("stored reduced-motion flag runs no view-transition animation", async ({ page }) => {
    await page.addInitScript((key) => {
      localStorage.setItem(key, JSON.stringify({ state: { reduceMotion: true }, version: 3 }));
    }, STORAGE_KEY);
    await openFirstPost(page);
    await page.waitForTimeout(400);
    if (await supportsVt(page)) expect(await readVtCalls(page)).toBeGreaterThan(0);
    expect((await readVt(page)).filter((a) => a.name !== "none")).toEqual([]);
  });
});

// Reading progress rail (blog posts): scroll timeline where supported, a JS
// fallback elsewhere. Both give the same scaleX, and it also shows under reduced motion.
test.describe("reading progress rail", () => {
  const POST = "/blog/rag-breaks-earlier-than-people-think/";
  const scaleX = (page: Page) =>
    page.locator(".progress-rail").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
  const scrollTo = (page: Page, fraction: number) =>
    page.evaluate((f) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), fraction);

  async function expectRail(page: Page) {
    await page.goto(POST);
    await page.locator(".progress-rail").waitFor({ state: "attached" });
    await expect.poll(() => scaleX(page)).toBeLessThan(0.05);
    await scrollTo(page, 0.5);
    await expect.poll(async () => Math.abs((await scaleX(page)) - 0.5)).toBeLessThan(0.1);
    await scrollTo(page, 1);
    await expect.poll(() => scaleX(page)).toBeGreaterThan(0.95);
  }

  test("tracks the scroll position", async ({ page }) => {
    await expectRail(page);
  });

  test.describe("with the OS reduced-motion setting", () => {
    test.use({ reducedMotion: "reduce" });
    test("still tracks the scroll position", async ({ page }) => {
      await expectRail(page);
    });
  });

  test("still tracks the scroll position with the stored reduce flag", async ({ page }) => {
    await page.addInitScript((key) => {
      localStorage.setItem(key, JSON.stringify({ state: { reduceMotion: true }, version: 3 }));
    }, STORAGE_KEY);
    await expectRail(page);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "reduce");
  });
});
