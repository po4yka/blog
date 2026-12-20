import { copyText } from "@/lib/clipboard";
import { useEffect, type RefObject } from "react";

// --- Copy-to-clipboard for code fences ---

// The copy button is static HTML rendered at build time by transformerCodeBlock
// (src/lib/shiki-code-block.ts). This binds one delegated click handler on the
// prose root; it only swaps the clicked button's label, never builds DOM.
export function CodeBlockCopy({ contentRef }: { contentRef: RefObject<HTMLDivElement | null> }) {
  useEffect(() => {
    const root = contentRef.current;
    if (!root) return;
    const timers = new Map<HTMLButtonElement, ReturnType<typeof setTimeout>>();

    // Every label comes from the build (rehypeCodeCopyLabel), in the post's own
    // language; keep the idle ones to restore after "copied".
    const setLabel = (btn: HTMLButtonElement, copied: boolean) => {
      btn.dataset.label ??= btn.getAttribute("aria-label") ?? "";
      btn.dataset.text ??= btn.textContent ?? "";
      btn.textContent = copied ? (btn.dataset.copiedText ?? "") : btn.dataset.text;
      btn.setAttribute("aria-label", copied ? (btn.dataset.copiedLabel ?? "") : btn.dataset.label);
    };

    const handleClick = (event: MouseEvent) => {
      const btn = (event.target as Element).closest<HTMLButtonElement>("button[data-copy-code]");
      if (!btn || !root.contains(btn)) return;
      // line numbers are CSS counters, so the code text holds only the code
      const code = btn.closest(".code-block")?.querySelector("pre code")?.textContent ?? "";
      copyText(code).then((ok) => {
        setLabel(btn, ok);
        if (!ok) {
          btn.textContent = document.documentElement.lang === "ru" ? "Ошибка" : "Copy failed";
          btn.setAttribute("aria-label", btn.textContent);
        }
        clearTimeout(timers.get(btn));
        timers.set(btn, setTimeout(() => setLabel(btn, false), 1500));
      });
    };

    root.addEventListener("click", handleClick);
    root.dataset.copyReady = "";
    root.dispatchEvent(new Event("copy:ready"));
    return () => {
      delete root.dataset.copyReady;
      root.removeEventListener("click", handleClick);
      timers.forEach((timer, btn) => {
        clearTimeout(timer);
        setLabel(btn, false);
      });
    };
  }, [contentRef]);

  return null;
}
