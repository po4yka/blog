import { lazy, Suspense, useEffect } from "react";
import { closeShortcutDialog, useShortcutDialog } from "@/lib/shortcuts";

const ShortcutsDialog = lazy(() => import("./KeyboardShortcutsDialog"));
const loadPalette = () => import("./CommandPalette/CommandPalette");
const CommandPalette = lazy(loadPalette);

export function KeyboardShortcuts() {
  const { active, opener } = useShortcutDialog();

  // Prefetch the palette once the visitor interacts, so the first Cmd/Ctrl+K opens without a network wait.
  useEffect(() => {
    const prefetch = () => {
      cleanup();
      if ("requestIdleCallback" in window) window.requestIdleCallback(() => void loadPalette());
      else setTimeout(() => void loadPalette(), 200);
    };
    const cleanup = () => {
      window.removeEventListener("pointerdown", prefetch, true);
      window.removeEventListener("keydown", prefetch, true);
    };
    window.addEventListener("pointerdown", prefetch, true);
    window.addEventListener("keydown", prefetch, true);
    return cleanup;
  }, []);

  return (
    <>
      {/* Two boundaries: the palette opens the help dialog, whose chunk may still load while the palette fades out. */}
      <Suspense fallback={null}>
        {active === "help" && <ShortcutsDialog open onOpenChange={closeShortcutDialog} opener={opener} />}
      </Suspense>
      <Suspense fallback={null}>
        {opener && <CommandPalette open={active === "palette"} onOpenChange={closeShortcutDialog} opener={opener} />}
      </Suspense>
    </>
  );
}
