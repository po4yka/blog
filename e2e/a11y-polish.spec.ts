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

test("a tag link filters the blog, and clearing the tag announces the new count", async ({ page }) => {
  await page.goto("/blog/?tag=RAG");
  const status = page.locator('main [role="status"]').first();
  const clear = page.getByRole("button", { name: "Clear filter: #RAG" });
  await expect(clear).toBeVisible();
  const tagged = await status.innerText();
  expect(tagged).toMatch(/^\d+ posts?$/);
  await clear.click();
  await expect(status).toHaveText(/^\d+ posts?$/);
  await expect(status).not.toHaveText(tagged);
  await expect(page).toHaveURL(/\/blog\/?$/);
});

test("gg top jumps without smooth scrolling under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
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
  await page.setViewportSize({ width: 1280, height: 800 });
  const top = page.getByRole("button", { name: /scroll to top/i });
  await expect(top).toBeVisible();
  await top.click();
  const calls = await page.evaluate(() => (window as unknown as { __calls: { behavior?: string }[] }).__calls);
  expect(calls.at(-1)?.behavior).toBe("auto");
});
