import { Suspense, use } from "react";
import { copyText } from "@/lib/clipboard";
import { scrollBehavior } from "@/lib/motion";
import { blogPostsMeta } from "@/data/blogMeta";
import { registerCommand, type Command } from "@/lib/commands";
import { CONTACT_EMAIL } from "@/lib/constants";
import { blogUrl, locales, type Locale } from "@/lib/i18n";
import { blogRouteLang, isBlogIndex, postPath } from "@/lib/blog/paths";
import { getSectionIds } from "@/lib/sections";
import { toggleHelp } from "@/lib/shortcuts";
import { useSettingsStore } from "@/stores/settingsStore";
import { Em } from "../ui";

const lang: Command = {
  name: "lang",
  description: "Switch the site language",
  completions: (partial) => locales.filter((l) => l.startsWith(partial)),
  execute: (args, ctx) => {
    const value = args[0] ?? "";
    const locale = locales.find((l) => l === value);
    if (!locale) return `lang: invalid value "${value}". Use: ${locales.join(", ")}`;
    useSettingsStore.getState().setLocale(locale satisfies Locale);
    const path = window.location.pathname;
    if (blogRouteLang(path) && blogRouteLang(path) !== locale) {
      const slug = path.split("/").filter(Boolean).at(-1)!;
      const next = isBlogIndex(path) ? blogUrl(locale) : postPath(blogPostsMeta, slug, locale);
      if (next && blogRouteLang(next) === locale) ctx.navigate(next);
    }
    return (
      <span>
        Language set to <Em>{locale}</Em>
      </span>
    );
  },
};

export function CopyResult({ result, ru }: { result: Promise<boolean>; ru: boolean }) {
  const copied = use(result);
  return (
    <span role="status">
      <span className="select-all">{CONTACT_EMAIL}</span>{" "}
      {copied ? (ru ? "скопировано" : "copied")
        : (ru ? "Скопируйте адрес вручную" : "Copy the address manually")}
    </span>
  );
}

const copy: Command = {
  name: "copy",
  description: "Copy a value to the clipboard (copy email)",
  completions: (partial) => ["email"].filter((c) => c.startsWith(partial)),
  execute: (args, ctx) => {
    if (args[0] !== "email") return "copy: usage: copy email";
    const result = copyText(CONTACT_EMAIL);
    return (
      <Suspense fallback={CONTACT_EMAIL}>
        <CopyResult result={result} ru={ctx.getLocale() === "ru"} />
      </Suspense>
    );
  },
};

const jump: Command = {
  name: "jump",
  description: "Scroll to a section of the current page",
  completions: (partial) => getSectionIds().filter((id) => id.startsWith(partial)),
  execute: (args) => {
    const id = args[0];
    if (!id) return "jump: missing operand. Try: jump projects-heading";
    const el = document.getElementById(id);
    if (!el) return `jump: ${id}: no such section on this page`;
    el.scrollIntoView({
      behavior: scrollBehavior(),
      block: "start",
    });
    return `Jumped to #${id}`;
  },
};

// The palette lists this command, so the dialog opens without a keyboard too.
const shortcuts: Command = {
  name: "shortcuts",
  description: "Show the keyboard shortcuts",
  execute: () => {
    toggleHelp();
    return null;
  },
};

[lang, copy, jump, shortcuts].forEach(registerCommand);
