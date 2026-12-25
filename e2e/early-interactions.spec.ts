import { expect, test, type Page } from "@playwright/test";
import { FILTERS_SHOWN } from "./helpers/blog-filters";

const post = "/blog/rag-breaks-earlier-than-people-think";

// Hold only the requested island. The real HTML and the other islands stay usable.
async function beforeHydration(page: Page, path: string, name: string, act: () => Promise<void>) {
  const chunk = `**/_astro/${name}.*.js`;
  const island = page.locator(`astro-island[component-url*="/${name}."]`);
  const loading = page.waitForRequest(chunk);
  const release = Promise.withResolvers<void>();
  await page.route(chunk, async (route) => {
    await release.promise;
    await route.continue();
  });
  try {
    await page.goto(path, { waitUntil: "commit" });
    await loading;
    await expect(island).toHaveAttribute("ssr", "");
    await act();
  } finally {
    release.resolve();
  }
  await expect(island).not.toHaveAttribute("ssr");
}

test.describe("early mobile controls", () => {
  test.use({ viewport: { width: 375, height: 840 }, hasTouch: true });

  test("one tap opens the menu and a second tap closes it", async ({ page }) => {
    const menu = page.locator('[aria-controls="mobile-menu"]');
    await beforeHydration(page, "/projects", "Nav", () => menu.tap());
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await menu.tap();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
  });

  for (const [path, island, trigger, title] of [
    ["/settings", "StatusLine", /Open status/, "Status"],
    [post, "BlogPostIsland", /^Contents$/, "CONTENTS"],
  ] as const) {
    test(`the ${title} sheet opens on the first tap`, async ({ page }) => {
      await beforeHydration(page, path, island, () => page.getByRole("button", { name: trigger }).tap());
      const sheet = page.getByRole("dialog", { name: title });
      await expect(sheet).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(sheet).toBeHidden();
    });
  }
});

test("rapid choices in settings keep the last value and independent changes", async ({ page }) => {
  const option = (name: string) => page.getByRole("main").getByRole("button", { name, exact: true });
  await beforeHydration(page, "/settings", "SettingsIsland", async () => {
    await option("dark").click();
    await option("light").click();
    await option("large").click();
  });
  await expect(option("light")).toHaveAttribute("aria-pressed", "true");
  await expect(option("large")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveCSS("font-size", "17px");
});

test("the last changelog filter wins", async ({ page }) => {
  const fix = page.getByRole("button", { name: /^fix/ });
  await beforeHydration(page, "/changelog", "ChangelogIsland", async () => {
    await page.getByRole("button", { name: /^feat/ }).click();
    await fix.click();
  });
  await expect(fix).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('astro-island[component-url*="ChangelogIsland"] ol ul > li')).toHaveCount(Number(await fix.locator("span").innerText()));
});

test("early category and tag choices both reach the URL and results", async ({ page }) => {
  test.skip(!FILTERS_SHOWN, "the list has too few posts to show its filters");
  await beforeHydration(page, "/blog", "BlogListIsland", async () => {
    await page.getByRole("button", { name: "Networking" }).click();
    await page.getByRole("button", { name: "#RAG" }).click();
  });
  await expect(page).toHaveURL(/category=Networking&tag=RAG/);
  await expect(page.getByRole("button", { name: "Clear filters" })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\?category=Networking$/);
});

for (const trigger of ["?", "status bar"]) {
  test(`help opens from ${trigger} before the shortcuts host loads`, async ({ page }) => {
    await beforeHydration(page, "/settings", "KeyboardShortcuts", async () => {
      await expect(page.locator('astro-island[component-url*="/StatusLine."]')).not.toHaveAttribute("ssr");
      if (trigger === "?") await page.keyboard.press("?");
      else await page.getByRole("button", { name: "Keyboard Shortcuts", exact: true }).click();
    });
    await expect(page.getByRole("dialog", { name: /keyboard shortcuts/i })).toBeVisible();
  });
}

test("the terminal accepts a command before the footer loads without navigating", async ({ page }) => {
  const prompt = page.locator("#terminal-input");
  await beforeHydration(page, "/settings?test=terminal", "Footer", async () => {
    await prompt.fill("whoami");
    await prompt.press("Enter");
  });
  await expect(page).toHaveURL(/\?test=terminal$/);
  await expect(page.locator("footer [aria-live]")).toContainText("po4yka");
  await expect(prompt).toHaveValue("");
});

test("typing immediately after / goes to the terminal", async ({ page }) => {
  await page.goto("/settings", { waitUntil: "domcontentloaded" });
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await page.keyboard.press("/");
  await page.keyboard.type("test");
  await expect(page.locator("#terminal-input")).toHaveValue("test");
});

test("clicking a figure while the article loads opens the selected image", async ({ page }) => {
  await beforeHydration(page, post, "BlogPostIsland", () => page.locator(".prose-blog img").first().click());
  await expect(page.getByRole("dialog", { name: "Image viewer" })).toBeVisible();
  await expect(page).toHaveURL(/fig=1/);
});

test("a code copy click reaches the static code block while the article loads", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  const block = page.locator(".code-block").first();
  await beforeHydration(page, "/blog/network-isnt-broken-just-here", "BlogPostIsland", () =>
    block.getByRole("button", { name: "Copy code" }).click(),
  );
  await expect(block.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await block.locator("pre code").textContent());
});

test("early category selection preserves a tag from a shared URL", async ({ page }) => {
  test.skip(!FILTERS_SHOWN, "the list has too few posts to show its filters");
  await beforeHydration(page, "/blog?tag=RAG", "BlogListIsland", () =>
    page.getByRole("button", { name: "Networking" }).click(),
  );
  await expect(page).toHaveURL(/tag=RAG&category=Networking/);
  await expect(page.getByRole("button", { name: "Clear filters" })).toBeVisible();
});

test("Escape cancels a pending menu open", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 840 });
  const menu = page.locator('[aria-controls="mobile-menu"]');
  await beforeHydration(page, "/settings", "Nav", async () => {
    await menu.click();
    await page.keyboard.press("Escape");
  });
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
});

test("a shortcut before the page modules load is handled once", async ({ page }) => {
  const release = Promise.withResolvers<void>();
  await page.route("**/_astro/*.js", async (route) => {
    await release.promise;
    await route.continue();
  });
  try {
    await page.goto("/settings", { waitUntil: "commit" });
    await expect(page.getByRole("main")).toBeVisible();
    await page.keyboard.press("?");
  } finally {
    release.resolve();
  }
  await expect(page.getByRole("dialog", { name: /keyboard shortcuts/i })).toBeVisible();
});

test("the footer keeps a draft typed after an early command", async ({ page }) => {
  const prompt = page.locator("#terminal-input");
  await beforeHydration(page, "/settings", "Footer", async () => {
    await prompt.fill("whoami");
    await prompt.press("Enter");
    await prompt.fill("history");
    await prompt.press("Enter");
    await page.keyboard.type("help");
  });
  await expect(prompt).toHaveValue("help");
  await expect(page.locator("footer [aria-live]").getByText("whoami", { exact: true })).toHaveCount(2);
  await expect(page.locator("footer [aria-live]")).toContainText("po4yka");
  await prompt.press("Enter");
  await expect(page.locator("footer [aria-live]")).toContainText("Available commands");
});

test("a slow Markdown download cannot overwrite a later link copy", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const release = Promise.withResolvers<void>();
  const md = `**${post}.md`;
  await page.route(md, async (route) => {
    await release.promise;
    await route.continue();
  });
  await page.goto(post, { waitUntil: "domcontentloaded" });
  // Isolate download ordering from the earlier race that can drop the first click.
  await expect(page.locator('astro-island[component-url*="/BlogPostIsland."]')).not.toHaveAttribute("ssr");
  const markdown = page.getByRole("button", { name: "Copy as Markdown" });
  const link = page.getByRole("button", { name: "Copy link" });
  const loading = page.waitForRequest(md);
  try {
    await markdown.click();
    await loading;
    await link.click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
  } finally {
    release.resolve();
  }
  await expect(link).toBeVisible();
  await expect(markdown).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
});

test("late nav controls cannot undo a newer choice in settings", async ({ page }) => {
  const main = page.getByRole("main");
  const theme = main.getByRole("button", { name: "light", exact: true });
  await beforeHydration(page, "/settings", "Nav", async () => {
    await expect(page.locator('astro-island[component-url*="/SettingsIsland."]')).not.toHaveAttribute("ssr");
    await page.getByRole("button", { name: /Switch theme/ }).click();
    await page.getByRole("navigation").getByRole("button", { name: "RU" }).click();
    await theme.click();
    await main.getByRole("button", { name: "EN", exact: true }).click();
  });
  await expect(theme).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.reload();
  await expect(theme).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("the tracker cannot hold up the keyboard shortcuts", async ({ page }) => {
  const loading = page.waitForRequest("**/m.js");
  const release = Promise.withResolvers<void>();
  await page.route("**/m.js", async (route) => {
    await release.promise;
    await route.continue();
  });
  try {
    await page.goto("/settings", { waitUntil: "commit" });
    await loading;
    await expect(page.getByRole("main")).toBeVisible();
    await page.keyboard.press("?");
    await expect(page.getByRole("dialog", { name: /keyboard shortcuts/i })).toBeVisible();
  } finally {
    release.resolve();
  }
});
