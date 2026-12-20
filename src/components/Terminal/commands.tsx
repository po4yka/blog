import { copyText } from "@/lib/clipboard";
import { m } from "motion/react";
import { useState, useCallback, useEffect, useRef, type ReactNode } from "react";
import { duration } from "@/lib/motion";
import { Reveal } from "@/components/ui/Reveal";
import { AnimatedCheck } from "./AnimatedCheck";
import { T } from "@/components/ui/T";
import { useLocale } from "@/stores/settingsStore";

/** One shared visually hidden live region, created on first use: a sibling per Cmd would add a child to space-y parents. */
function announce(text: string) {
  let region = document.getElementById("sr-announcer");
  if (!region) {
    region = document.createElement("div");
    region.id = "sr-announcer";
    region.className = "sr-only";
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    document.body.appendChild(region);
  }
  // Clear first so a repeat copy re-announces the same text.
  region.textContent = "";
  const el = region;
  setTimeout(() => { el.textContent = text; }, 50);
}

function useCopyFeedback() {
  const { t } = useLocale();
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = useCallback(async (text: string, successLabel: string) => {
    const ok = await copyText(text);
    clearTimeout(timer.current);
    setState(ok ? "copied" : "failed");
    announce(ok ? successLabel : t("blogPost.copyMarkdownFail"));
    if (ok) timer.current = setTimeout(() => setState("idle"), 1200);
  }, [t]);
  return { copy, copied: state === "copied", failed: state === "failed", t };
}

/**
 * Command prompt. Static — no typing theatre. Click to copy.
 */
export function Cmd({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { copied, failed, t, copy } = useCopyFeedback();
  const handleCopy = useCallback(() => {
    const text = ref.current?.querySelector("[data-cmd-text]")?.textContent?.trim();
    if (text) void copy(text, t("terminal.copied"));
  }, [copy, t]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        if (e.key === " ") e.preventDefault();
        handleCopy();
      }
    },
    [handleCopy],
  );

  return (
    <Reveal
      ref={ref}
      className="flex flex-wrap items-baseline gap-2 group cursor-pointer font-mono text-mono-lg min-w-0 min-h-11 md:min-h-0 active:opacity-70"
      speed="fast"
      delay={delay}
      onClick={handleCopy}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
    >
      <span
        className="select-none"
        style={{ color: "var(--emphasis)", fontWeight: 500 }}
      >
        $
      </span>
      {/* Accessible name = the visible command plus this suffix, so the
          name contains the label (WCAG 2.5.3) instead of replacing it. */}
      <span className="sr-only">
        (<T k="terminal.copyCommand" />)
      </span>
      <span
        data-cmd-text
        className="text-foreground min-w-0 wrap-anywhere group-hover:opacity-100 transition-opacity duration-150"
        style={{ opacity: 0.92 }}
      >
        {children}
      </span>
      {/* The copied state is a fade only (rule A1/A3: no travel on press feedback). */}
      <m.span
        className="select-none flex items-center"
        style={{ color: "var(--muted-foreground)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: copied ? 1 : 0 }}
        transition={{ duration: duration.fast }}
      >
        {copied && <AnimatedCheck size={12} />}
      </m.span>
      {failed && <span className="text-label text-muted-foreground">{t("blogPost.copyMarkdownFail")}</span>}
    </Reveal>
  );
}

/**
 * Output block with click-to-copy. Hairline left rule replaces the accent-tinted border.
 */
export function OutputBlock({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { copied, failed, t, copy } = useCopyFeedback();
  const handleCopy = useCallback(() => {
    const text = ref.current?.querySelector("[data-output-text]")?.textContent?.trim();
    if (text) void copy(text, t("blogPost.copied"));
  }, [copy, t]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        if (e.key === " ") e.preventDefault();
        handleCopy();
      }
    },
    [handleCopy],
  );

  return (
    <Reveal
      ref={ref}
      className={`relative pl-6 md:pl-8 font-mono cursor-pointer group/output ${className}`}
      style={{ borderLeft: "1px solid var(--rule)" }}
      speed="slow"
      delay={delay}
      onClick={handleCopy}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      title="Click to copy"
    >
      <div data-output-text>{children}</div>
      <span className="sr-only">(click to copy)</span>
      <m.span
        className="absolute -top-1 right-0 flex items-center select-none"
        style={{ color: "var(--muted-foreground)" }}
        initial={{ opacity: 0 }}
        animate={copied ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: duration.fast }}
      >
        {copied && <AnimatedCheck size={12} />}
      </m.span>
      {failed && <span className="text-label text-muted-foreground">{t("blogPost.copyMarkdownFail")}</span>}
    </Reveal>
  );
}
