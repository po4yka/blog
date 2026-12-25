import { buildMeta } from "@/data/buildMeta";
import { PanelShell } from "./_helpers";
import { T, TCount } from "@/components/ui/T";

const GH_REPO = "po4yka/blog";

const DATE_LOCALES = { en: "en-US", ru: "ru-RU" } as const;
const DATE_FORMAT: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" };

/** The date in both languages; html[data-locale] shows one. */
function LocalDate({ iso }: { iso: string }) {
  const d = new Date(iso);
  return (
    <>
      <span data-l="en">{d.toLocaleDateString(DATE_LOCALES.en, DATE_FORMAT)}</span>{" "}
      <span data-l="ru" lang="ru">{d.toLocaleDateString(DATE_LOCALES.ru, DATE_FORMAT)}</span>
    </>
  );
}

/**
 * Facts of the running build, plus the way to the diagram that closes the page.
 * One row per fact on phones, one strip from `md`.
 * Server-only: the static HTML carries both languages (T).
 */
export function BuildStats({ delay = 0 }: { delay?: number }) {
  const rows: Array<{ label: React.ReactNode; value: React.ReactNode }> = [
    {
      label: <T k="hero.buildDeploy" />,
      value: (
        <time dateTime={buildMeta.deployDate}>
          <LocalDate iso={buildMeta.deployDate} />
        </time>
      ),
    },
    {
      label: <T k="hero.buildCommit" />,
      value: (
        <a
          href={`https://github.com/${GH_REPO}/commit/${buildMeta.commitHash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hit-44 text-foreground/90 hover:text-foreground underline decoration-dotted underline-offset-2 transition-colors duration-150"
        >
          {buildMeta.commitHash}
          <span className="sr-only">
            {" ("}
            <T k="links.opensNewWindow" />)
          </span>
        </a>
      ),
    },
    { label: "Astro", value: `v${buildMeta.astroVersion}` },
    {
      label: <T k="hero.buildContent" />,
      value: (
        <>
          {/* Each count stays on one line with its trailing separator; the row wraps only between counts. */}
          <span className="whitespace-nowrap"><TCount n={buildMeta.postCount} forms={{ en: ["post", "posts"], ru: ["пост", "поста", "постов"] }} />{" ·"}</span>{" "}
          <span className="whitespace-nowrap"><TCount n={buildMeta.projectCount} forms={{ en: ["project", "projects"], ru: ["проект", "проекта", "проектов"] }} />{" ·"}</span>{" "}
          <span className="whitespace-nowrap"><TCount n={buildMeta.roleCount} forms={{ en: ["role", "roles"], ru: ["роль", "роли", "ролей"] }} /></span>
        </>
      ),
    },
    {
      label: <T k="footer.architecture" />,
      value: (
        <a
          href="#architecture"
          className="hit-44 text-foreground/90 hover:text-foreground underline decoration-dotted underline-offset-2 transition-colors duration-150"
        >
          <T k="architecture.heading" /> <span aria-hidden="true">↓</span>
        </a>
      ),
    },
  ];

  return (
    <PanelShell
      label={<T k="hero.buildLabel" />}
      delay={delay}
    >
      <dl className="m-0 px-4 py-3 space-y-1.5 md:space-y-0 md:flex md:flex-wrap md:gap-x-10 md:gap-y-3">
        {rows.map((row, i) => (
          <div key={i} className="flex items-baseline justify-between gap-4 min-w-0 md:block">
            <dt className="text-muted-foreground text-mono-sm shrink-0">{row.label}</dt>
            <dd className="m-0 text-foreground/90 text-mono-sm text-right md:text-left min-w-0 break-words">{row.value}</dd>
          </div>
        ))}
      </dl>
    </PanelShell>
  );
}
