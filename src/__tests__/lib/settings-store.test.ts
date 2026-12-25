import { afterEach, describe, expect, it, vi } from "vitest";
import { migratePreferences } from "@/stores/settingsStore";

const KEY = "site_preferences";

/** Load a fresh store in a fake browser, as on a page load. */
async function loadStore({ languages = ["en-US"], stored }: { languages?: string[]; stored?: unknown }) {
  const items = new Map<string, string>();
  if (stored) items.set(KEY, JSON.stringify(stored));
  const root = {
    dataset: {},
    classList: { toggle: () => false },
    style: { setProperty: () => {} },
    setAttribute: vi.fn(),
    removeAttribute: () => {},
  };
  vi.stubGlobal("location", { pathname: "/" });
  vi.stubGlobal("window", {
    navigator: { languages },
    matchMedia: () => ({ matches: false, addEventListener: () => {} }),
    localStorage: {
      getItem: (k: string) => items.get(k) ?? null,
      setItem: (k: string, v: string) => void items.set(k, v),
      removeItem: (k: string) => void items.delete(k),
    },
  });
  vi.stubGlobal("document", {
    documentElement: root,
    addEventListener: () => {},
    querySelector: () => null,
    createElement: () => ({ setAttribute: () => {} }),
    head: { appendChild: () => {} },
  });
  vi.resetModules();
  const { useSettingsStore } = await import("@/stores/settingsStore");
  return { store: useSettingsStore, root, saved: () => JSON.parse(items.get(KEY) ?? "null") };
}

afterEach(() => vi.unstubAllGlobals());

describe("migratePreferences", () => {
  const kept = { theme: "dark", reduceMotion: true, fontSize: "large", locale: "ru", keyboardShortcuts: false } as const;

  it("keeps every other preference of version 4 and drops the grid and effects settings", () => {
    expect(migratePreferences({ ...kept, gridGuides: false, effects: "off" })).toEqual(kept);
  });

  it("does not allow corrupt preferences to replace store actions", () => {
    const state = migratePreferences({ locale: "invalid", setTheme: false, theme: "other", fontSize: 3 });
    expect(state).toMatchObject({ theme: "system", fontSize: "default" });
    expect(state).not.toHaveProperty("setTheme");
    expect(state).not.toHaveProperty("locale");
  });

  it("accepts missing data", () => {
    expect(migratePreferences(null)).toEqual({ theme: "system", reduceMotion: false, fontSize: "default", keyboardShortcuts: true });
  });
});

describe("a stored version 4 state", () => {
  it("is rewritten as version 5 on load, with the visitor's choices", async () => {
    const state = { theme: "dark", reduceMotion: true, fontSize: "compact", locale: "en", keyboardShortcuts: false };
    const { store, saved } = await loadStore({ languages: ["ru"], stored: { state: { ...state, gridGuides: false, effects: "reduced" }, version: 4 } });
    expect(store.getState()).toMatchObject(state);
    expect(saved()).toEqual({ state, version: 5 });
  });
});

describe("language", () => {
  it.each([
    [["ru-RU", "en"], "ru"],
    [["en-GB", "ru"], "en"],
    [["de-DE", "de"], "en"],
  ])("follows a browser with %j until the visitor chooses", async (languages, locale) => {
    const { store, root, saved } = await loadStore({ languages });
    expect(store.getState().locale).toBe(locale);
    expect(root.setAttribute).toHaveBeenCalledWith("data-locale", locale);

    store.getState().setTheme("dark");
    expect(saved().state).toMatchObject({ theme: "dark" });
    expect(saved().state).not.toHaveProperty("locale");
  });

  it("saves a choice, and the choice wins over the browser", async () => {
    const first = await loadStore({ languages: ["ru"] });
    first.store.getState().setLocale("en");
    expect(first.saved().state.locale).toBe("en");

    const second = await loadStore({ languages: ["ru"], stored: first.saved() });
    expect(second.store.getState().locale).toBe("en");
  });

  it("reset forgets the choice and follows the browser again", async () => {
    const { store, saved } = await loadStore({ languages: ["ru"], stored: { state: { locale: "en" }, version: 5 } });
    store.getState().resetPreferences();
    expect(store.getState().locale).toBe("ru");
    expect(saved().state).not.toHaveProperty("locale");
  });
});
