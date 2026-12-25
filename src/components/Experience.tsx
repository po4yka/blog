import { roles } from "@/data/experienceData";

import { SectionHeader } from "./SectionHeader";
import { Localized, T, TCount } from "./ui/T";

/**
 * The three latest roles, one line each; /experience has the full history.
 * Server-only (no client directive): static HTML with both languages, no JS.
 */
export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-heading" className="space-y-5">
      <SectionHeader
        number="05"
        label="EXPERIENCE"
        heading={<T k="experience.heading" />}
        meta={<TCount n={roles.length} forms={{ en: ["role", "roles"], ru: ["должность", "должности", "должностей"] }} />}
        id="experience-heading"
      />
      <div className="col-body space-y-0">
          {roles.slice(0, 3).map((role) => {
            const current = role.period.endsWith(" — Present");
            return (
            <div
              key={role.period}
              className="grid grid-cols-1 lg:grid-cols-9 lg:gap-x-(--grid-gap) py-5 border-b border-border last:border-b-0 -mx-2 px-2 rounded-[2px]"
            >
              {/* 9 columns with the page gap match the 9 page columns .col-body spans, so the rail border sits on a grid guide. */}
              <div className="relative pl-5 lg:col-span-6">
                {/* Status marker: ● current, ○ past */}
                <span
                  className={`absolute left-0 top-0 text-sm leading-6 select-none text-foreground ${current ? "opacity-80" : "opacity-30"}`}
                  aria-hidden="true"
                >
                  {current ? "●" : "○"}
                </span>
                <p className="m-0 text-foreground text-base leading-6 font-medium">
                  <Localized en={role.title} ru={role.ru.title} />
                </p>
                <p className="m-0 mt-0.5 text-foreground/80 text-sm">
                  {role.company}
                  {/* Inline period — mobile/tablet only; desktop moves it to the timeline rail column */}
                  <span className="lg:hidden text-muted-foreground tabular-nums">
                    <span aria-hidden="true">{" · "}</span>
                    <Localized en={role.period} ru={role.ru.period} />
                  </span>
                </p>
                {role.summary && role.ru.summary && (
                  <p className="m-0 mt-1.5 text-muted-foreground text-sm leading-relaxed">
                    <Localized en={role.summary} ru={role.ru.summary} />
                  </p>
                )}
              </div>

              {/* Desktop timeline rail: period right-aligned against a continuous hairline */}
              <div
                className="hidden lg:flex lg:col-span-3 items-start justify-end pl-4"
                style={{ borderLeft: "1px solid var(--rule)" }}
              >
                <span className="text-muted-foreground text-sm leading-6 tabular-nums">
                  <Localized en={role.period} ru={role.ru.period} />
                </span>
              </div>
            </div>
            );
          })}
      </div>

      <div className="col-body pt-1">
        <a
          href="/experience"
          className="text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors duration-200 inline-flex items-center min-h-[44px] text-sm"
        >
          {/* The accessible name starts with the visible text (WCAG 2.5.3). */}
          <T k="experience.viewAll" />
          <span className="sr-only">
            {" — "}
            <T k="experience.viewAllLabel" />
          </span>
        </a>
      </div>
    </section>
  );
}
