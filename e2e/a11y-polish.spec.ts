import { pluralize } from "../src/lib/plural";
import { roles } from "../src/data/experienceData";
import { test, expect, type Page } from "@playwright/test";

const storeLocale = (page: Page, locale: "en" | "ru") =>
  page.addInitScript((l) => localStorage.setItem("site_preferences", JSON.stringify({ state: { locale: l }, version: 3 })), locale);

test("the home page hydrates in Russian without React errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/api/github/**", (r) => r.abort());
  await storeLocale(page, "ru");
  await page.goto("/");
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
  await page.waitForTimeout(1500);
  expect(errors.filter((e) => /hydrat|#418|#423|#425/i.test(e))).toEqual([]);
});

test("Tab leaves the footer shell input", async ({ page }) => {
  await page.goto("/");
  const input = page.locator("footer input").first();
  await input.focus();
  await page.keyboard.press("Tab");
  await expect(input).not.toBeFocused();
});

test("the experience page prints real counts in its static HTML", async ({ request }) => {
  const html = await (await request.get("/experience/")).text();
  expect(roles.length).toBeGreaterThan(0);
  for (const lang of ["en", "ru"] as const) {
    const label = pluralize(roles.length, lang, { en: ["role", "roles"], ru: ["должность", "должности", "должностей"] });
    expect(html).toContain(`>${label}</span>`);
  }
});

test("filtering the blog by tag presses the tag and announces the count", async ({ page }) => {
  await page.goto("/blog/");
  await expect(page.locator('astro-island[component-url*="BlogListIsland"]')).not.toHaveAttribute("ssr", { timeout: 10_000 });
  const tag = page.locator("button[aria-pressed]").first();
  await tag.click();
  await expect(tag).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('main [role="status"]').first()).toHaveText(/\d/);
});

test("g g jumps to the top without smooth scrolling under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('astro-island[component-url*="KeyboardShortcuts"]')).not.toHaveAttribute("ssr", { timeout: 10_000 });
  await page.evaluate(() => window.scrollTo(0, 2000));
  await page.evaluate(() => {
    const calls: unknown[] = [];
    (window as unknown as { __calls: unknown[] }).__calls = calls;
    const orig = window.scrollTo.bind(window);
    window.scrollTo = ((...args: unknown[]) => {
      calls.push(args[0]);
      return (orig as (...a: unknown[]) => void)(...args);
    }) as typeof window.scrollTo;
  });
  await page.keyboard.press("g");
  await page.keyboard.press("g");
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __calls: { behavior?: string }[] }).__calls.at(-1)?.behavior))
    .toBe("auto");
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test.describe("at 375px", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("copying a command announces it in one shared live region", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/projects/");
    const cmd = page.locator('[role="button"]:has([data-cmd-text])').first();
    await expect(cmd).toHaveCount(1);
    await expect(cmd.locator("xpath=ancestor::astro-island")).not.toHaveAttribute("ssr", { timeout: 10_000 });
    await cmd.scrollIntoViewIfNeeded();
    await cmd.click();
    await expect(page.locator("#sr-announcer")).toHaveText("Command copied");
    await cmd.click();
    await expect(page.locator("#sr-announcer")).toHaveCount(1);
  });

  test("the contents bar sits on the bottom edge of a post, and the page end clears it", async ({ page }) => {
    await page.goto("/blog/rag-breaks-earlier-than-people-think/");
    const bar = page.locator(".mobile-toc-bar");
    await expect(bar).toBeVisible();
    const m = await bar.evaluate((el) => ({
      height: el.getBoundingClientRect().height,
      bottom: window.innerHeight - el.getBoundingClientRect().bottom,
      clearance: parseFloat(getComputedStyle(document.body).paddingBottom),
    }));
    expect(m.bottom).toBe(0);
    expect(m.clearance).toBeGreaterThanOrEqual(Math.floor(m.height));
  });

  test("no bar takes the bottom edge on a page without contents", async ({ page }) => {
    await page.goto("/projects/");
    await expect(page.locator("astro-island[ssr][client=idle]")).toHaveCount(0);
    expect(await page.evaluate(() => getComputedStyle(document.body).paddingBottom)).toBe("0px");
    const fixed = await page.evaluate(() =>
      [...document.querySelectorAll("body *")].filter((el) => {
        const cs = getComputedStyle(el);
        return cs.position === "fixed" && cs.display !== "none" && el.getBoundingClientRect().height > 1 && el.getBoundingClientRect().bottom >= window.innerHeight;
      }).length,
    );
    expect(fixed).toBe(0);
  });
});
