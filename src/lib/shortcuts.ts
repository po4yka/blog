import { create } from "zustand";
import { useSettingsStore, type ThemeMode } from "@/stores/settingsStore";
import { switchTheme, centerOf, targetTheme } from "./themeTransition";
import { scrollBehavior } from "./motion";
import { blogIndexPath } from "./blog/paths";

// The nav, status bar and lazy dialogs hydrate independently. Keep the requested
// dialog here so the last open, toggle or Escape also works before the host mounts.
export const useShortcutDialog = create<{
  active: "help" | "palette" | null;
  opener: HTMLElement | null;
}>(() => ({ active: null, opener: null }));

export function openPalette(opener: HTMLElement | null) {
  useShortcutDialog.setState({ active: "palette", opener: opener ?? document.body });
}

export function closeShortcutDialog() {
  useShortcutDialog.setState({ active: null });
}

export function toggleHelp() {
  const { active } = useShortcutDialog.getState();
  if (active !== "palette") useShortcutDialog.setState({ active: active === "help" ? null : "help" });
}

const themeOrder: ThemeMode[] = ["dark", "light", "system"];

const NAV_ROUTES: Record<string, string> = {
  h: "/",
  p: "/projects",
  e: "/experience",
  b: "/blog",
  s: "/settings",
};

function isInputTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

function getSections(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-section-name]"));
}

function findCurrentSectionIndex(): number {
  const sections = getSections();
  const viewportTop = window.scrollY;
  let closest = 0;
  let closestDist = Infinity;
  for (let i = 0; i < sections.length; i++) {
    const dist = Math.abs((sections[i]?.offsetTop ?? 0) - viewportTop - 80);
    if (dist < closestDist) {
      closestDist = dist;
      closest = i;
    }
  }
  return closest;
}

function scrollToSection(direction: 1 | -1) {
  if (window.location.pathname !== "/") return;
  const sections = getSections();
  if (sections.length === 0) return;
  const current = findCurrentSectionIndex();
  const next = Math.max(0, Math.min(sections.length - 1, current + direction));
  sections[next]?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
}

function focusTerminal() {
  const input = document.getElementById("terminal-input") as HTMLInputElement | null;
  if (input) {
    input.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
    input.focus({ preventScroll: true });
  }
}

function cycleTheme() {
  const idx = themeOrder.indexOf(targetTheme());
  const toggle = [...document.querySelectorAll("[data-theme-toggle]")].find((el) => el.getClientRects().length > 0);
  switchTheme(themeOrder[(idx + 1) % themeOrder.length] ?? "light", toggle ? centerOf(toggle) : undefined);
}

let chordUntil = 0;

export function handleShortcut(e: KeyboardEvent) {
  if (e.isComposing) return;
  const { active } = useShortcutDialog.getState();
  if (e.key === "Escape") {
    chordUntil = 0;
    if (active) {
      closeShortcutDialog();
      e.preventDefault();
    } else if (isInputTarget(e.target)) {
      (e.target as HTMLElement).blur();
    }
    return;
  }

  // Match the physical key on every keyboard layout, including Cyrillic.
  if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.code === "KeyK") {
    e.preventDefault();
    if (e.repeat || active === "help") return;
    if (active === "palette") closeShortcutDialog();
    else openPalette(document.activeElement instanceof HTMLElement ? document.activeElement : null);
    return;
  }

  if (isInputTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (!useSettingsStore.getState().keyboardShortcuts) return;
  if (active && !(active === "help" && e.key === "?")) return;

  // Compare event times so a quick chord works even in the same render frame.
  if (e.timeStamp < chordUntil) {
    chordUntil = 0;
    if (e.key === "g") {
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
    } else {
      const route = NAV_ROUTES[e.key];
      if (!route) return;
      window.location.assign(
        e.key === "b" ? blogIndexPath(window.location.pathname, useSettingsStore.getState().locale) : route,
      );
    }
  } else {
    switch (e.key) {
      case "?": toggleHelp(); break;
      case "t": cycleTheme(); break;
      case "/": focusTerminal(); break;
      case "j": scrollToSection(1); break;
      case "k": scrollToSection(-1); break;
      case "g": chordUntil = e.timeStamp + 1000; break;
      default: return;
    }
  }
  e.preventDefault();
}
