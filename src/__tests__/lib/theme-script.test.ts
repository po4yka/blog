import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { matchLocale } from "@/lib/i18n";

// The inline script cannot import matchLocale, so it repeats the rule. This runs the real script text.
const source = readFileSync("src/layouts/ThemeScript.astro", "utf8").match(/<script[^>]*define:vars[^>]*>([\s\S]*)<\/script>/)![1]!;

function firstPaint({ languages, stored, pathname = "/" }: { languages: unknown; stored?: string; pathname?: string }) {
  const attributes: Record<string, string> = {};
  const root = {
    lang: "en",
    setAttribute: (k: string, v: string) => (attributes[k] = v),
    classList: { add: () => {} },
    style: { setProperty: () => {} },
  };
  const document = { documentElement: root, querySelector: () => ({ setAttribute: () => {} }) };
  new Function("themeColors", "document", "window", "navigator", "localStorage", "location", source)(
    {},
    document,
    { matchMedia: () => ({ matches: false }) },
    { languages },
    { getItem: () => stored ?? null },
    { pathname },
  );
  return { locale: attributes["data-locale"], lang: root.lang };
}

const prefs = (state: object) => JSON.stringify({ state, version: 5 });

describe("ThemeScript language", () => {
  it.each([
    [["ru-RU", "ru", "en-US"], "ru"],
    [["RU"], "ru"],
    [["en-US", "ru"], "en"],
    [["de-DE", "de"], "en"],
    [["uk-UA", "ru", "en"], "ru"],
    // Rusyn starts with the same two letters but is another language.
    [["rue"], "en"],
    [[], "en"],
  ])("with no saved choice, a browser with %j gets %s, the same as the store", (languages, expected) => {
    expect(firstPaint({ languages })).toEqual({ locale: expected, lang: expected });
    expect(firstPaint({ languages, stored: prefs({ theme: "dark" }) }).locale).toBe(expected);
    expect(matchLocale(languages)).toBe(expected);
  });

  it("a saved choice wins", () => {
    expect(firstPaint({ languages: ["ru"], stored: prefs({ locale: "en" }) }).locale).toBe("en");
    expect(firstPaint({ languages: ["en"], stored: prefs({ locale: "ru" }) }).locale).toBe("ru");
  });

  it("ignores an invalid saved language and missing browser data", () => {
    expect(firstPaint({ languages: ["ru"], stored: prefs({ locale: "xx" }) }).locale).toBe("ru");
    expect(firstPaint({ languages: undefined, stored: "{broken" }).locale).toBe("en");
  });

  it("leaves the language of a blog page to its URL", () => {
    expect(firstPaint({ languages: ["ru"], pathname: "/blog/some-post" })).toEqual({ locale: "ru", lang: "en" });
  });
});
