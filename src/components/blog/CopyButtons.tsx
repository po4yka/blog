import { useState, useCallback, useEffect, useRef } from "react";
import { copyText, startCopyDownload } from "@/lib/clipboard";
import { Link2, FileCode2 } from "lucide-react";
import { AnimatedCheck } from "@/components/Terminal";
import { useLocale } from "@/stores/settingsStore";
import type { Locale } from "@/lib/i18n";
import { markdownUrl } from "@/lib/blog/format";

const COPY_BTN_CLASS =
  "inline-flex items-center gap-1.5 min-h-11 text-muted-foreground hover:text-foreground hover:underline transition-colors duration-150 cursor-pointer font-mono text-label";

// --- Copy link ---

export function CopyLinkButton() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const [manual, setManual] = useState("");
  const { t, locale } = useLocale();

  const handleCopy = useCallback(async () => {
    const href = window.location.href;
    const success = await copyText(href);
    clearTimeout(timer.current);
    setCopied(success);
    setManual(success ? "" : href);
    if (success) timer.current = setTimeout(() => setCopied(false), 2000);
  }, []);

  return (
    <>
      <button type="button" onClick={handleCopy} className={COPY_BTN_CLASS}>
        {copied ? <><AnimatedCheck size={11} /> {t("blogPost.copied")}</> : <><Link2 size={11} /> {t("blogPost.copyLink")}</>}
      </button>
      {manual && <span role="status" className="min-w-0 wrap-anywhere">
        {locale === "ru" ? "Скопируйте ссылку вручную" : "Copy the link manually"}{" "}
        <span className="select-all">{manual}</span>
      </span>}
      <span role="status" className="sr-only">{copied ? t("blogPost.copied") : ""}</span>
    </>
  );
}

// --- Copy as Markdown ---

export function CopyMarkdownButton({ slug, lang }: { slug: string; lang: Locale }) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const { t } = useLocale();

  const mdUrl = markdownUrl(slug, lang);

  const request = useRef<AbortController | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => {
    request.current?.abort();
    clearTimeout(timer.current);
  }, [mdUrl]);

  const handleCopy = useCallback(async () => {
    const download = startCopyDownload();
    request.current = download;
    clearTimeout(timer.current);
    setState("idle");
    try {
      const res = await fetch(mdUrl, { signal: download.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const markdown = await res.text();
      if (download.signal.aborted) return;
      const success = await copyText(markdown, download);
      if (request.current !== download || download.signal.aborted) return;
      setState(success ? "copied" : "error");
      if (success) timer.current = setTimeout(() => setState("idle"), 2000);
    } catch {
      if (!download.signal.aborted) setState("error");
    }
  }, [mdUrl]);

  const label = state === "error" ? t("blogPost.copyMarkdownFail") : t("blogPost.copyMarkdown");

  return (
    <>
      <button type="button" onClick={handleCopy} className={COPY_BTN_CLASS}>
        {state === "copied" ? <><AnimatedCheck size={11} /> {t("blogPost.copied")}</> : <><FileCode2 size={11} /> {label}</>}
      </button>
      {state === "error" && <a className="min-h-11 inline-flex items-center underline" href={mdUrl}>Markdown</a>}
      <span role="status" className="sr-only">
        {state === "copied" ? t("blogPost.copied") : state === "error" ? t("blogPost.copyMarkdownFail") : ""}
      </span>
    </>
  );
}
