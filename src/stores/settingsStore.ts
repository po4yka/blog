import { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist, subscribeWithSelector, type PersistStorage } from "zustand/middleware";
import { t, defaultLocale, type Locale, type TranslationKey } from "@/lib/i18n";
import { applyReducedMotion, onSystemReducedMotionChange } from "@/lib/motion";
import { applyLocale } from "@/lib/localeDom";
import { setThemeColor } from "@/lib/themeColors";

export type ThemeMode = "light" | "dark" | "system";
export type FontSize = "default" | "large" | "compact";
/** Visual effects: the hero field runs (full), shows as a still (reduced) or is removed (off). Independent of reduceMotion. */
export type Effects = "full" | "reduced" | "off";

export interface SitePreferences {
  theme: ThemeMode;
  reduceMotion: boolean;
  fontSize: FontSize;
  locale: Locale;
  keyboardShortcuts: boolean;
  gridGuides: boolean;
  effects: Effects;
}

interface SettingsActions {
  setTheme: (theme: ThemeMode) => void;
  setReduceMotion: (reduceMotion: boolean) => void;
  setFontSize: (fontSize: FontSize) => void;
  setLocale: (locale: Locale) => void;
  setKeyboardShortcuts: (keyboardShortcuts: boolean) => void;
  setGridGuides: (gridGuides: boolean) => void;
  setEffects: (effects: Effects) => void;
  resetPreferences: () => void;
}

type SettingsStore = SitePreferences & SettingsActions;

// Seed reduceMotion from the OS accessibility preference so hand-rolled JS
// animations (which gate on this flag, not on Motion's own media-query check)
// respect prefers-reduced-motion before the visitor ever opens /settings.
const systemReduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const defaults: SitePreferences = {
  theme: "system",
  reduceMotion: systemReduceMotion(),
  fontSize: "default",
  locale: defaultLocale,
  keyboardShortcuts: true,
  gridGuides: true,
  effects: "full",
};

/** Validate stored fields on every load, including data from the current version. */
export function migratePreferences(persisted: unknown): SitePreferences {
  const p = persisted && typeof persisted === "object" ? (persisted as Partial<SitePreferences>) : {};
  return {
    theme: p.theme === "dark" || p.theme === "light" ? p.theme : "system",
    locale: p.locale === "ru" ? "ru" : "en",
    fontSize: p.fontSize === "large" || p.fontSize === "compact" ? p.fontSize : "default",
    effects: p.effects === "reduced" || p.effects === "off" ? p.effects : "full",
    reduceMotion: typeof p.reduceMotion === "boolean" ? p.reduceMotion : defaults.reduceMotion,
    keyboardShortcuts: p.keyboardShortcuts !== false,
    gridGuides: p.gridGuides !== false,
  };
}

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyToDOM(prefs: Pick<SitePreferences, "theme" | "reduceMotion" | "fontSize" | "gridGuides" | "effects">) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  const resolved = prefs.theme === "system" ? getSystemTheme() : prefs.theme;
  root.classList.toggle("dark", resolved === "dark");
  root.classList.toggle("light", resolved === "light");
  setThemeColor(resolved);

  applyReducedMotion(prefs.reduceMotion);

  const sizes: Record<FontSize, string> = { compact: "15px", default: "16px", large: "17px" };
  root.style.setProperty("--font-size", sizes[prefs.fontSize]);

  if (prefs.gridGuides) delete root.dataset.grid;
  else root.dataset.grid = "off";

  // No attribute means full; islands read only this attribute, never the store.
  if (prefs.effects === "full") delete root.dataset.effects;
  else root.dataset.effects = prefs.effects;
}

const storageListeners = new Set<() => void>();
let temporary = false;

function setTemporary(value: boolean) {
  if (temporary === value) return;
  temporary = value;
  storageListeners.forEach((notify) => notify());
}

function subscribeStorage(notify: () => void) {
  storageListeners.add(notify);
  return () => storageListeners.delete(notify);
}

export function useTemporaryPreferences() {
  return useSyncExternalStore(subscribeStorage, () => temporary, () => false);
}

// Access to the storage object itself can throw. Keep Zustand's in-memory state usable.
const storage: PersistStorage<SitePreferences> = {
  getItem(name) {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(name);
      return raw ? JSON.parse(raw) : null;
    } catch {
      setTemporary(true);
      return null;
    }
  },
  setItem(name, value) {
    try {
      window.localStorage.setItem(name, JSON.stringify(value));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  },
  removeItem(name) {
    try {
      window.localStorage.removeItem(name);
    } catch {
      setTemporary(true);
    }
  },
};

export const useSettingsStore = create<SettingsStore>()(
  subscribeWithSelector(
    persist(
      (set) => ({
        ...defaults,
        setTheme: (theme) => set({ theme }),
        setReduceMotion: (reduceMotion) => set({ reduceMotion }),
        setFontSize: (fontSize) => set({ fontSize }),
        setLocale: (locale) => set({ locale }),
        setKeyboardShortcuts: (keyboardShortcuts) => set({ keyboardShortcuts }),
        setGridGuides: (gridGuides) => set({ gridGuides }),
        setEffects: (effects) => set({ effects }),
        resetPreferences: () => set({ ...defaults }),
      }),
      {
        name: "site_preferences",
        storage,
        partialize: ({ theme, reduceMotion, fontSize, locale, keyboardShortcuts, gridGuides, effects }) => ({ theme, reduceMotion, fontSize, locale, keyboardShortcuts, gridGuides, effects }),
        migrate: migratePreferences,
        merge: (stored, current) => ({ ...current, ...migratePreferences(stored) }),
        version: 4,
      },
    ),
  ),
);

// Apply DOM side-effects on every state change
if (typeof window !== "undefined") {
  const applyPreferences = () => {
    const state = useSettingsStore.getState();
    applyToDOM(state);
    applyLocale(state.locale);
  };
  applyPreferences();
  // The swap replaces the html attributes. Use the live state, even if a write failed.
  document.addEventListener("astro:before-swap", (event) => {
    const { theme } = useSettingsStore.getState();
    const resolved = theme === "system" ? getSystemTheme() : theme;
    const root = (event as import("astro:transitions/client").TransitionBeforeSwapEvent).newDocument.documentElement;
    root.classList.toggle("dark", resolved === "dark");
    root.classList.toggle("light", resolved === "light");
  });
  document.addEventListener("astro:after-swap", applyPreferences);

  // Subscribe to future changes
  useSettingsStore.subscribe(
    (state) => ({ theme: state.theme, reduceMotion: state.reduceMotion, fontSize: state.fontSize, gridGuides: state.gridGuides, effects: state.effects }),
    (prefs) => applyToDOM(prefs),
    { fireImmediately: false },
  );
  useSettingsStore.subscribe((state) => state.locale, applyLocale, { fireImmediately: false });

  // Listen for system theme changes
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    const state = useSettingsStore.getState();
    if (state.theme === "system") {
      applyToDOM({ theme: state.theme, reduceMotion: state.reduceMotion, fontSize: state.fontSize, gridGuides: state.gridGuides, effects: state.effects });
    }
  });

  // A live OS reduced-motion toggle re-syncs data-motion.
  onSystemReducedMotionChange(() => applyReducedMotion(useSettingsStore.getState().reduceMotion));
}

/** Convenience hook preserving the original useSettings() API */
export function useSettings() {
  const { theme, reduceMotion, fontSize, locale, keyboardShortcuts, gridGuides, effects, setTheme, setReduceMotion, setFontSize, setLocale, setKeyboardShortcuts, setGridGuides, setEffects, resetPreferences } =
    useSettingsStore();

  const resolvedTheme: "light" | "dark" = theme === "system" ? getSystemTheme() : theme;

  return {
    theme,
    reduceMotion,
    fontSize,
    locale,
    keyboardShortcuts,
    gridGuides,
    effects,
    resolvedTheme,
    setTheme,
    setReduceMotion,
    setFontSize,
    setLocale,
    setKeyboardShortcuts,
    setGridGuides,
    setEffects,
    resetPreferences,
  };
}

const PageLocaleContext = createContext<Locale | null>(null);

/**
 * Pins useLocale() below it to the page's content language. Blog post pages use it: the URL fixes
 * the language (/blog = en, /blog/ru = ru), so their chrome is in that language in the static HTML too.
 */
export const PageLocaleProvider = PageLocaleContext.Provider;

const subscribeNever = () => () => {};

/** Convenience hook for i18n -- returns locale, setter, and a bound t() function */
export function useLocale() {
  const pageLocale = useContext(PageLocaleContext);
  const storedLocale = useSettingsStore((s) => s.locale);
  // The prerendered HTML is in the default locale. Hydrate with it (the server snapshot), then
  // re-render in the stored locale; reading the stored locale on the first render mismatches the HTML.
  const hydrated = useSyncExternalStore(subscribeNever, () => true, () => false);
  const locale = pageLocale ?? (hydrated ? storedLocale : defaultLocale);
  const setLocale = useSettingsStore((s) => s.setLocale);
  // Memoize the bound t() so its reference is stable across renders (changes
  // only when locale changes). Without this, every consumer that lists t in a
  // useEffect/useMemo dependency array re-runs on every render — which made
  // ImageLightbox's setFigures effect loop infinitely ("Maximum update depth
  // exceeded") on posts containing images.
  const tt = useCallback((key: TranslationKey) => t(locale, key), [locale]);
  return { locale, setLocale, t: tt };
}
