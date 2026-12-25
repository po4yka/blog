import type { ReactNode } from "react";
import { CONTACT_EMAIL, GITHUB_USERNAME } from "@/lib/constants";
import { t, type Locale } from "@/lib/i18n";
import { T } from "./ui/T";

const CONTACTS: { id: string; label: ReactNode; href: string }[] = [
  { id: "email", label: <T k="hero.email" />, href: `mailto:${CONTACT_EMAIL}` },
  { id: "github", label: "GitHub", href: `https://github.com/${GITHUB_USERNAME}` },
  { id: "linkedin", label: "LinkedIn", href: "https://linkedin.com/in/pochaev-nikita/" },
  { id: "telegram", label: "Telegram", href: "https://t.me/po4yka" },
];

/** The job title. A hyphenated word ("Android-разработчик") stays on one line; the shared string keeps its plain hyphen. */
function roleTitle(locale: Locale): ReactNode[] {
  return t(locale, "hero.role")
    .split(/(\S+-\S+)/)
    .map((part) => (part.includes("-") ? <span key={part} className="whitespace-nowrap">{part}</span> : part));
}

/**
 * Home intro: who the author is and how to reach them. Server-only (no client
 * directive), both languages in the HTML. Nothing fades, because the h1 or the
 * intro paragraph is the largest contentful paint.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="max-w-[42rem]">
      <h1 id="hero-heading" className="display-2">
        <T k="hero.name" />
      </h1>
      <p className="mt-1 text-foreground/80">
        <span data-l="en">{roleTitle("en")}</span>{" "}
        <span data-l="ru" lang="ru">{roleTitle("ru")}</span>
      </p>
      <p className="mt-4 text-[1.0625rem] leading-[1.6] text-muted-foreground">
        <T k="hero.intro" />
      </p>
      <p className="mt-3 text-sm text-muted-foreground">
        <T k="hero.baseValue" /> · <T k="hero.statusValue" />
      </p>
      {/* The padding is part of each link, so a short label still has a 44px target and the gaps stay equal. */}
      <ul className="mt-1 -mx-2.5 flex flex-wrap">
        {CONTACTS.map(({ id, label, href }) => {
          const external = href.startsWith("http");
          return (
            <li key={id}>
              <a
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                className="inline-flex min-h-[44px] items-center px-2.5 text-sm text-foreground underline underline-offset-4 decoration-(--rule) hover:decoration-current transition-colors duration-(--dur-fast) active:opacity-70"
                data-umami-event="hero-cta"
                data-umami-event-target={id}
              >
                {label}
                {external && (
                  <span className="sr-only">
                    {" ("}
                    <T k="links.opensNewWindow" />)
                  </span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
