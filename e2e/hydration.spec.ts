import { test, expect } from "@playwright/test";

function setupConsoleCapture(page: import("@playwright/test").Page) {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  return errors;
}

function expectNoRelevantConsoleErrors(errors: string[]): void {
  const nonCspErrors = errors.join("\n").replace(/^.*Content Security Policy.*$/gim, "").trim();
  expect(nonCspErrors).toBe("");
}

function expectNoHydrationErrors(errors: string[]): void {
  expect(errors.join("\n").toLowerCase()).not.toMatch(
    /hydration|did not match|text content mismatch/,
  );
}

test.describe("React island hydration", () => {
  test("homepage loads without console errors", async ({ page }) => {
    const errors = setupConsoleCapture(page);

    await page.goto("/");
    // Wait for page to fully settle
    await page.waitForLoadState("networkidle");

    expectNoRelevantConsoleErrors(errors);
  });

  test("no hydration mismatch errors on homepage", async ({ page }) => {
    const errors = setupConsoleCapture(page);

    await page.goto("/");
    await page.waitForLoadState("networkidle");

    expectNoHydrationErrors(errors);
  });

  test("client:visible data panels hydrate when scrolled into view", async ({ page }) => {
    // These islands render a loading placeholder on the server; an empty island never hydrates.
    await page.route("**/api/github/**", (r) => r.abort());
    for (const [path, name] of [["/", "git-log"], ["/", "activity-calendar"], ["/projects", "open-source"]] as const) {
      await page.goto(path);
      const island = page.locator(`[data-section-name="${name}"] astro-island`);
      await island.evaluate((el) => el.closest("[data-section-name]")?.scrollIntoView());
      await expect(island).not.toHaveAttribute("ssr", { timeout: 10_000 });
    }
  });

  test("blog list island becomes interactive", async ({ page }) => {
    const errors = setupConsoleCapture(page);

    await page.goto("/blog?tag=RAG");
    await page.waitForLoadState("networkidle");

    // The filter of the link applies, and clearing it brings every post back.
    const rows = page.locator("main li h2");
    const clear = page.getByRole("button", { name: "Clear filter: #RAG" });
    await expect(clear).toBeVisible();
    const tagged = await rows.count();
    await clear.click();
    await expect(clear).toHaveCount(0);
    expect(await rows.count()).toBeGreaterThan(tagged);

    expectNoHydrationErrors(errors);
  });

  test("settings island becomes interactive", async ({ page }) => {
    const errors = setupConsoleCapture(page);

    await page.goto("/settings");
    await page.waitForLoadState("networkidle");

    // Theme toggle buttons should be visible and clickable
    const lightBtn = page.getByRole("button", { name: "light", exact: true });
    await expect(lightBtn).toBeVisible();
    await lightBtn.click();

    // Verify it responded -- html should have "light" class
    await expect(page.locator("html")).toHaveClass(/\blight\b/);

    expectNoHydrationErrors(errors);
  });

});
