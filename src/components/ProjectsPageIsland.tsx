import { ExternalLink } from "lucide-react";
import { T } from "./ui/T";

function GithubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}
import { OperatorPanel } from "./Terminal";
import { Panel } from "./ui/Panel";
import { SectionHeader } from "./SectionHeader";
import { ErrorBoundary } from "./ErrorBoundary";

import { projects } from "@/data/projectsData";
import { MotionProvider } from "./MotionProvider";
import { useLocale } from "@/stores/settingsStore";
import { useEffect, useState } from "react";
import { OpenSourcePanel, Stars } from "./Decorations/OpenSourcePanel";
import { deferIdle } from "./Decorations/_utils";
import { GITHUB_USERNAME } from "@/lib/constants";
import type { GitHubProjectRelease, GitHubRepoSummary } from "@/types";
import type { Locale } from "@/lib/i18n";
import { pluralize } from "@/lib/plural";

type ReleaseMap = Record<string, GitHubProjectRelease | null>;

const RELEASE_FORMS = {
  en: ["release", "releases"] as [string, string],
  ru: ["\u0440\u0435\u043b\u0438\u0437", "\u0440\u0435\u043b\u0438\u0437\u0430", "\u0440\u0435\u043b\u0438\u0437\u043e\u0432"] as [string, string, string],
};

const REPO_LINK = new RegExp(`^https://github\\.com/${GITHUB_USERNAME}/([^/#?]+)/?$`, "i");

/** Repository name of a link to this account's GitHub, or undefined for any other link. */
const repoOf = (href: string): string | undefined => REPO_LINK.exec(href)?.[1];

function monthYear(iso: string, locale: Locale): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", { month: "short", year: "numeric" }).format(d);
}

const LINK_CLASS =
  "inline-flex min-h-11 md:min-h-0 max-w-full items-center gap-1.5 text-muted-foreground hover:text-foreground hover:underline underline-offset-4 transition-colors duration-150";

/** Latest release of the project, real data from GitHub, or nothing. */
function ReleaseLine({ release }: { release: GitHubProjectRelease }) {
  const { t, locale } = useLocale();
  const count = release.hasMore
    ? `${release.count}+ ${locale === "ru" ? "релизов" : "releases"}`
    : pluralize(release.count, locale, RELEASE_FORMS);
  return (
    <a href={release.url} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
      {/* The accessible name keeps the visible text (WCAG 2.5.3) and adds the repository and the new-window note. */}
      <span className="wrap-anywhere tabular-nums">
        <span className="sr-only">{release.repo} </span>
        <span className="font-medium text-foreground">{release.tagName}</span>
        {release.prerelease && ` ${t("projects.prerelease")}`}
        {` · ${monthYear(release.publishedAt, locale)} · ${count}`}
        <span className="sr-only"> ({t("links.opensNewWindow")})</span>
      </span>
    </a>
  );
}

function ProjectEntry({ project, releases, stars }: { project: (typeof projects)[number]; releases: ReleaseMap; stars: ReadonlyMap<string, number> }) {
  const { t, locale } = useLocale();
  const copy = locale === "ru" ? project.ru : project;
  const release = project.links.map((l) => releases[repoOf(l.href) ?? ""]).find((r): r is GitHubProjectRelease => !!r);
  const facts = [project.platforms.join(", "), project.year].filter(Boolean).join(" · ");

  return (
    <div id={project.slug} className="py-6 scroll-mt-20 font-sans text-sm">
      <h2 className="wrap-anywhere">{project.name}</h2>
      <p className="mt-1.5 text-muted-foreground tabular-nums">
        {facts}
        {project.status && <> · <span className="whitespace-nowrap">{copy.status}</span></>}
      </p>

      <p className="mt-3 text-base leading-relaxed text-foreground/85 max-w-[70ch]">{copy.description}</p>

      {(project.links.length > 0 || release) && (
        <div className="mt-3 flex flex-wrap items-center gap-x-6 md:gap-y-2">
          {project.links.map((link) => {
            const repo = repoOf(link.href);
            const count = repo ? stars.get(repo) : undefined;
            return (
              <a
                key={link.href}
                href={link.href}
                className={LINK_CLASS}
                target="_blank"
                rel="noopener noreferrer"
                data-umami-event="click-project-link"
                data-umami-event-target={`${project.name}:${link.type}`}
              >
                {repo ? <GithubIcon size={14} /> : <ExternalLink size={14} aria-hidden="true" />}
                <span className="min-w-0 wrap-anywhere">{repo ? `${GITHUB_USERNAME}/${repo}` : link.type}</span>
                {!!count && <Stars count={count} />}
                <span className="sr-only">({t("links.opensNewWindow")})</span>
              </a>
            );
          })}
          {release && <ReleaseLine release={release} />}
        </div>
      )}

      <details className="mt-1">
        <summary className="cursor-pointer py-3 text-muted-foreground hover:text-foreground">
          {locale === "ru" ? "Технические подробности" : "Technical details"}
        </summary>
        <p className="text-foreground/85 leading-relaxed max-w-[70ch]">{copy.longDescription}</p>
        <p className="mt-2 text-muted-foreground wrap-anywhere">{project.tags.join(" · ")}</p>
      </details>
    </div>
  );
}

export function ProjectsPage() {
  const { t } = useLocale();
  const [releases, setReleases] = useState<ReleaseMap>({});
  const [repos, setRepos] = useState<GitHubRepoSummary[]>([]);
  const [repoStatus, setRepoStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const stars = new Map(repos.map((r) => [r.name, r.stars]));

  useEffect(() => {
    // GitHub facts: fetched after load so they never sit on the critical path.
    return deferIdle(() => {
      fetch("/api/github/repos")
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
        .then((data: unknown) => {
          // The API answers with an empty list when GitHub does not respond.
          if (!Array.isArray(data) || data.length === 0) throw new Error("no repositories");
          setRepos(data as GitHubRepoSummary[]);
          setRepoStatus("ready");
        })
        .catch(() => setRepoStatus("unavailable"));
      fetch("/api/github/releases")
        .then((r) => (r.ok ? r.json() : {}))
        .then((d: ReleaseMap) => setReleases(d ?? {}))
        .catch(() => {});
    });
  }, []);
  return (
    <ErrorBoundary>
    <MotionProvider>
    <div className="space-y-8">
      <SectionHeader
        level={1}
        number="04"
        label="PROJECTS"
        heading={<T k="projects.pageHeading" />}
        meta={`${projects.length} ${t("projectsPage.entries")}`}
      />

      {/* Repositories by stars (GitHub API): the strongest facts on the page, in a frame short
          enough to keep the project list in the first viewport. */}
      <div data-section-name="open-source">
        <OpenSourcePanel repos={repos} status={repoStatus} />
      </div>

      {/* Project entries + sticky index rail (lg): one row per project, deep-linking into the entry. */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <nav
          aria-label={t("projectsPage.indexLabel")}
          className="hidden lg:block lg:col-span-3 lg:sticky lg:top-16"
        >
          <Panel>
            <div className="flex items-baseline justify-between px-4 py-2" style={{ borderBottom: "1px solid var(--rule)" }}>
              <span className="label-meta">INDEX</span>
              <span className="font-mono text-muted-foreground-dim" style={{ fontSize: 11, letterSpacing: "0.04em" }}>
                {projects.length}
              </span>
            </div>
            <ol className="list-none m-0 px-3 py-2">
              {projects.map((project, i) => (
                <li key={project.slug}>
                  <a
                    href={`#${project.slug}`}
                    className="flex items-baseline gap-2 py-1.5 px-1 -mx-1 rounded-[2px] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-150 font-mono text-mono-sm"
                  >
                    <span className="text-muted-foreground-dim tabular-nums shrink-0" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="truncate min-w-0 font-sans">{project.name}</span>
                    {project.year && (
                      <span className="ml-auto text-muted-foreground-dim tabular-nums shrink-0">{project.year}</span>
                    )}
                  </a>
                </li>
              ))}
            </ol>
          </Panel>
        </nav>

        <div className="lg:col-span-9 min-w-0">
          <OperatorPanel delay={0.05}>
            <ul className="list-none m-0 p-0">
              {projects.map((project) => (
                <li key={project.slug} className="border-b border-rule last:border-b-0">
                  <ProjectEntry project={project} releases={releases} stars={stars} />
                </li>
              ))}
            </ul>
          </OperatorPanel>
        </div>
      </div>

    </div>
    </MotionProvider>
    </ErrorBoundary>
  );
}
