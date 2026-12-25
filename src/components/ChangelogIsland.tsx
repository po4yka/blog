import { useEffect, useState } from "react";
import { changelog } from "@/data/changelog";
import { filterReleases, monthLabel, splitReleases } from "@/lib/changelogGroups";
import type { ChangelogRelease } from "@/types";
import { Tag } from "./Terminal";
import { MotionProvider } from "./MotionProvider";
import { ErrorBoundary } from "./ErrorBoundary";
import { Localized, TCount } from "./ui/T";
import { useLocale } from "@/stores/settingsStore";

const GH_REPO = "po4yka/blog";

/**
 * Release notes for the site itself, generated from conventional commits:
 * one release per day that shipped a feat, fix or perf change, versioned
 * like a mobile build (calendar version + commit ordinal).
 */
const TYPES = ["feat", "fix", "perf"] as const;
type Filter = "all" | (typeof TYPES)[number];

const allEntries = changelog.flatMap((r) => r.entries);
const COUNTS: Record<Filter, number> = {
  all: allEntries.length,
  ...(Object.fromEntries(TYPES.map((type) => [type, allEntries.filter((e) => e.type === type).length])) as Record<
    (typeof TYPES)[number],
    number
  >),
};

const { recent, older } = splitReleases(changelog);
const RELEASE_FORMS = { en: ["release", "releases"], ru: ["выпуск", "выпуска", "выпусков"] } satisfies Parameters<typeof TCount>[0]["forms"];
const ENTRY_FORMS = { en: ["entry", "entries"], ru: ["запись", "записи", "записей"] } satisfies Parameters<typeof TCount>[0]["forms"];

export function ChangelogPage() {
  const { t } = useLocale();
  // "all" on the server and on hydration, so every entry is in the static HTML.
  const [filter, setFilter] = useState<Filter>("all");
  // Current browsers open a closed <details> for a link to a release inside it; older ones do not.
  useEffect(() => {
    const reveal = () => {
      const target = document.getElementById(window.location.hash.slice(1));
      const group = target?.closest("details");
      if (!target || !group || group.open) return;
      group.open = true;
      target.scrollIntoView();
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  const recentShown = filterReleases(recent, filter);
  const olderShown = older
    .map((m) => ({ ...m, releases: filterReleases(m.releases, filter) }))
    .filter((m) => m.releases.length > 0);

  return (
    <ErrorBoundary>
    <MotionProvider>
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex flex-wrap gap-1 sm:gap-2" role="group" aria-label={t("changelog.filter")}>
          {(["all", ...TYPES] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-11 md:min-h-0 rounded-[2px] border font-mono text-label cursor-pointer transition-colors duration-150 ${
                filter === value
                  ? "text-foreground font-medium border-border bg-muted"
                  : "text-muted-foreground border-transparent hover:text-foreground hover:bg-muted"
              }`}
            >
              {value === "all" ? t("changelog.all") : value}
              <span className="tabular-nums text-muted-foreground-dim">{COUNTS[value]}</span>
            </button>
          ))}
        </div>
        <p className="m-0 label-meta text-muted-foreground tabular-nums" aria-live="polite">
          {COUNTS[filter]} / {COUNTS.all} {t("changelog.entries")}
        </p>
      </div>

      {recentShown.length > 0 && <ReleaseList releases={recentShown} />}

      {olderShown.length > 0 && (
        <div className="mt-8 border-t border-border">
          {/* Native <details>: find-in-page, a link to a release inside and a page without JS all open it.
              The key remounts the groups on a filter change, so each new filter opens every match. */}
          {olderShown.map(({ month, releases }) => (
            <details key={`${filter}:${month}`} open={filter !== "all"} className="border-b border-border">
              <summary className="cursor-pointer py-3 font-sans text-sm text-foreground hover:bg-muted transition-colors duration-150">
                <span className="font-medium mr-2"><Localized {...monthLabel(month)} /></span>{" "}
                <span className="inline-block label-meta text-muted-foreground">
                  <TCount n={releases.length} forms={RELEASE_FORMS} />{" · "}
                  <TCount n={releases.reduce((n, r) => n + r.entries.length, 0)} forms={ENTRY_FORMS} />
                </span>
              </summary>
              <div className="pt-4 pb-8">
                <ReleaseList releases={releases} />
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
    </MotionProvider>
    </ErrorBoundary>
  );
}

/** Releases with their entries. The version is the link to its own release. */
function ReleaseList({ releases }: { releases: ChangelogRelease[] }) {
  const { t } = useLocale();
  return (
    <ol className="list-none m-0 p-0 space-y-8">
      {releases.map((release) => (
        <li key={release.version} id={release.version} className="scroll-mt-20 grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-3">
          {/* Version column */}
          <div className="md:col-span-3">
            <a
              href={`#${release.version}`}
              className="hit-44 inline-block font-mono text-foreground font-medium tabular-nums text-mono-lg hover:underline underline-offset-4"
            >
              {release.version}
            </a>
            <div className="mt-1 label-meta text-muted-foreground-dim">
              {t("changelog.build")} {release.build}
            </div>
          </div>

          {/* Entries */}
          <ul className="md:col-span-9 list-none m-0 p-0" style={{ borderTop: "1px solid var(--rule)" }}>
            {release.entries.map((entry) => (
              <li
                key={entry.hash}
                className="grid grid-cols-[3.75rem_minmax(0,1fr)_auto] items-baseline gap-x-3 py-2.5"
                style={{ borderBottom: "1px dashed var(--rule)" }}
              >
                <Tag variant={entry.breaking ? "highlight" : "default"}>{entry.type}</Tag>
                <span className="font-sans text-sm text-foreground/85 leading-[1.5]">
                  {entry.scope && (
                    <span className="font-mono text-mono-sm text-muted-foreground">{entry.scope}: </span>
                  )}
                  {entry.subject}
                </span>
                <a
                  href={`https://github.com/${GH_REPO}/commit/${entry.hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${entry.hash} (${t("links.opensNewWindow")})`}
                  className="inline-flex items-center min-h-11 md:min-h-0 font-mono text-mono-sm text-muted-foreground-dim hover:text-foreground hover:underline underline-offset-4 transition-colors duration-150 tabular-nums"
                >
                  {entry.hash}
                </a>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
