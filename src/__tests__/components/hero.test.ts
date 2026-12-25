import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Hero } from "@/components/Hero";
import { CONTACT_EMAIL } from "@/lib/constants";
import { t } from "@/lib/i18n";

const out = renderToStaticMarkup(createElement(Hero));

describe("Hero", () => {
  it("has the name in both languages inside one h1", () => {
    expect(out.match(/<h1/g)).toHaveLength(1);
    const h1 = out.match(/<h1[^>]*>.*?<\/h1>/s)?.[0] ?? "";
    expect(h1).toContain('id="hero-heading"');
    expect(h1).toMatch(/<span data-l="en"[^>]*>Nikita Pochaev<\/span>/);
    expect(h1).toMatch(/<span data-l="ru"[^>]*>Никита Почаев<\/span>/);
  });

  it("keeps the hyphenated job title on one line without changing its text", () => {
    const [before, after] = t("ru", "hero.role").split("Android-разработчик");
    expect(out).toContain(`${before}<span class="whitespace-nowrap">Android-разработчик</span>${after}</span>`);
    expect(out).toContain(`>${renderToStaticMarkup(t("en", "hero.role"))}</span>`);
  });

  it("fades nothing, so the name and the intro can be the LCP element", () => {
    expect(out).not.toContain("data-reveal");
  });

  it("links each contact once, with one GitHub link", () => {
    const hrefs = [...out.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual([
      `mailto:${CONTACT_EMAIL}`,
      "https://github.com/po4yka",
      "https://linkedin.com/in/pochaev-nikita/",
      "https://t.me/po4yka",
    ]);
    // Three of the four open a new window and say so.
    expect(out.match(/target="_blank" rel="noopener noreferrer"/g)).toHaveLength(3);
    expect(out.match(/opens in new window/g)).toHaveLength(3);
  });
});
