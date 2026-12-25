import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { useLocale } from "@/stores/settingsStore";
import type { TranslationKey } from "@/lib/i18n";

const SHORTCUT_GROUPS: { labelKey: TranslationKey; shortcuts: { keys: string; descKey: TranslationKey }[] }[] = [
  {
    labelKey: "shortcuts.navigation",
    shortcuts: [
      { keys: "g h", descKey: "shortcuts.goHome" },
      { keys: "g p", descKey: "shortcuts.goProjects" },
      { keys: "g e", descKey: "shortcuts.goExperience" },
      { keys: "g b", descKey: "shortcuts.goBlog" },
      { keys: "g s", descKey: "shortcuts.goSettings" },
    ],
  },
  {
    labelKey: "shortcuts.sections",
    shortcuts: [
      { keys: "j", descKey: "shortcuts.nextSection" },
      { keys: "k", descKey: "shortcuts.prevSection" },
      { keys: "g g", descKey: "blogPost.scrollToTop" },
    ],
  },
  {
    labelKey: "shortcuts.utilities",
    shortcuts: [
      { keys: "Ctrl K", descKey: "shortcuts.palette" },
      { keys: "t", descKey: "shortcuts.cycleTheme" },
      { keys: "/", descKey: "shortcuts.focusTerminal" },
      { keys: "?", descKey: "shortcuts.toggleHelp" },
      { keys: "Esc", descKey: "shortcuts.closeBlur" },
    ],
  },
];

function Kbd({ children }: { children: string }) {
  // key-cap chrome comes from the global kbd rule in theme.css
  return <kbd className="text-xs text-foreground/80">{children}</kbd>;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Element that opened the palette. Takes focus back when the dialog was opened from a palette row. */
  opener: HTMLElement | null;
}

export default function ShortcutsDialog({ open, onOpenChange, opener }: Props) {
  const { t } = useLocale();
  // The dialog has no Radix trigger, so it returns focus itself. A palette input is gone by then.
  const [previous] = useState(() => document.activeElement as HTMLElement | null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-md bg-card border border-border"
        aria-describedby={undefined}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          (previous?.isConnected ? previous : opener)?.focus({ preventScroll: true });
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-sm text-muted-foreground uppercase tracking-widest font-medium">
            {t("shortcuts.title")}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-5">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.labelKey}>
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                {t(group.labelKey)}
              </div>
              <div className="space-y-1.5">
                {group.shortcuts.map((s) => (
                  <div key={s.keys} className="flex items-center justify-between gap-4">
                    <span className="text-sm text-foreground/80">{t(s.descKey)}</span>
                    <span className="flex gap-1">
                      {s.keys.split(" ").map((k, i) => (
                        <Kbd key={i}>{k}</Kbd>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="text-center text-xs text-muted-foreground pt-2">
          {t("shortcuts.pressToClose")}
        </div>
      </DialogContent>
    </Dialog>
  );
}
