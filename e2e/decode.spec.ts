import { test, expect, type Page } from "@playwright/test";

// Decode (src/lib/decode.ts): [data-decode] values decode once on entering the
// viewport. The final text is always in the server HTML.

type Log = Record<string, { texts: string[]; labels: string[]; maxDelta: number; visible: boolean }>;

/** Before any page script runs, record every text, aria-label and box change of each [data-decode] element. */
async function installRecorder(page: Page) {
  await page.addInitScript(() => {
    const log: Log = {};
    (window as unknown as { __decodeLog: Log }).__decodeLog = log;
    const ids = new WeakMap<Element, string>();
    let boxes = new WeakMap<Element, DOMRect>();
    let n = 0;
    const entry = (el: Element) => {
      if (!ids.has(el)) ids.set(el, `d${n++}`);
      return (log[ids.get(el)!] ??= { texts: [], labels: [], maxDelta: 0, visible: false });
    };
    const sample = () => {
      document.querySelectorAll("[data-decode]").forEach((el) => {
        const e = entry(el);
        const text = el.textContent ?? "";
        if (e.texts.at(-1) !== text) e.texts.push(text);
        const label = el.getAttribute("aria-label");
        if (label !== null && e.labels.at(-1) !== label) e.labels.push(label);
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        e.visible = true;
        // A font swap is not a decode shift. fonts.ready can resolve before a script subset
        // (Cyrillic) starts loading, so restart the baselines while any face is loading.
        if (document.fonts.status !== "loaded") return void (boxes = new WeakMap());
        const first = boxes.get(el);
        if (!first) boxes.set(el, r);
        else e.maxDelta = Math.max(e.maxDelta, Math.abs(r.width - first.width), Math.abs(r.height - first.height));
      });
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
}

/** The section numbers under a post cover are the values that decode. They get the mark when the island mounts. */
async function openPost(page: Page) {
  await page.goto("/blog/ru/rag-breaks-earlier-than-people-think");
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await expect(page.locator("[data-decode]").first()).toBeAttached();
  await page.locator("[data-decode]").first().scrollIntoViewIfNeeded();
}

const readLog = (page: Page) => page.evaluate(() => (window as unknown as { __decodeLog: Log }).__decodeLog);

async function walk(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 300) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
  });
  await page.waitForTimeout(800);
}

test.describe("decode", () => {
  test("nothing on the home page is marked for decode", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#hero-heading")).toBeVisible();
    await expect(page.locator("[data-decode]")).toHaveCount(0);
  });

  test("at 375px in Russian no decoded value changes its box", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.addInitScript(() => localStorage.setItem("site_preferences", JSON.stringify({ state: { locale: "ru" }, version: 4 })));
    await installRecorder(page);
    await openPost(page);
    // Scroll on only after a value has changed, or it can leave the viewport before it decodes.
    await expect.poll(async () => Object.values(await readLog(page)).some((e) => e.texts.length > 1)).toBe(true);
    await walk(page);
    const visible = Object.values(await readLog(page)).filter((e) => e.visible);
    expect(visible.length).toBeGreaterThan(0);
    expect(visible.filter((e) => e.texts.length > 1).length).toBeGreaterThan(0);
    for (const e of visible) expect(e.maxDelta, e.texts.at(-1)).toBeLessThan(1);
  });

  test("with effects off nothing decodes", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("site_preferences", JSON.stringify({ state: { effects: "off" }, version: 4 })));
    await installRecorder(page);
    await openPost(page);
    await expect(page.locator("html")).toHaveAttribute("data-effects", "off");
    await walk(page);
    const log = Object.values(await readLog(page));
    expect(log.length).toBeGreaterThan(0);
    expect(log.every((e) => e.texts.length === 1 && e.labels.length === 0)).toBe(true);
  });
});
