import { Star } from "lucide-react";
import { PanelShell } from "./_helpers";
import { pluralize } from "@/lib/plural";
import { useLocale } from "@/stores/settingsStore";
import type { GitHubRepoSummary } from "@/types";

// Two rows of two on desktop: the project list below stays in the first viewport.
const MAX_REPOS = 4;

const STAR_FORMS = {
  en: ["star", "stars"] as [string, string],
  ru: ["звезда", "звезды", "звёзд"] as [string, string, string],
};

const REPO_FORMS = {
  en: ["repository", "repositories"] as [string, string],
  ru: ["репозиторий", "репозитория", "репозиториев"] as [string, string, string],
};

const ROW = "flex h-full min-h-11 flex-col justify-center px-4 py-2.5";
// Two lines at a fixed height, so the frame keeps its size when the data arrives.
const DESCRIPTION = "max-sm:hidden mt-1 h-10 text-sm leading-5 line-clamp-2 text-muted-foreground";

/** A star count: an icon and the number on screen, "95 stars" to a screen reader. */
export function Stars({ count }: { count: number }) {
  const { locale } = useLocale();
  return (
    <span className="shrink-0 tabular-nums text-foreground">
      <span aria-hidden="true" className="inline-flex items-center gap-1">
        <Star size={13} strokeWidth={1.75} />
        {count}
      </span>
      <span className="sr-only">{pluralize(count, locale, STAR_FORMS)}</span>
    </span>
  );
}

/** The most-starred public repositories, each linked. The page fetches the list, because the project entries use it too. */
export function OpenSourcePanel({
  repos,
  status,
  delay = 0,
}: {
  repos: GitHubRepoSummary[];
  status: "loading" | "ready" | "unavailable";
  delay?: number;
}) {
  const { t, locale } = useLocale();
  const top = [...repos].sort((a, b) => b.stars - a.stars).slice(0, MAX_REPOS);
  const totalStars = repos.reduce((sum, r) => sum + r.stars, 0);

  return (
    <PanelShell
      label={t("projects.openSource")}
      labelRight={
        status === "ready" ? (
          <span className="uppercase">
            {pluralize(totalStars, locale, STAR_FORMS)}
            {/* No room beside the Russian title on a phone. */}
            <span className="max-sm:hidden"> · {pluralize(repos.length, locale, REPO_FORMS)}</span>
          </span>
        ) : (
          "\u00a0"
        )
      }
      delay={delay}
    >
      <ul className="list-none m-0 p-0 grid grid-cols-1 sm:grid-cols-2 font-sans *:border-b *:border-rule *:last:border-b-0 sm:*:nth-last-2:border-b-0 sm:*:odd:border-r">
        {status === "ready"
          ? top.map((repo) => (
              <li key={repo.name} className="min-w-0">
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${ROW} group no-underline hover:bg-muted transition-colors duration-150`}
                  data-umami-event="click-repository"
                  data-umami-event-target={repo.name}
                >
                  {/* Fixed height: the icon's baseline would stretch the line past the 24px of a loading row. */}
                  <span className="flex h-6 items-baseline gap-3">
                    <span className="min-w-0 truncate font-medium text-foreground group-hover:underline underline-offset-4">
                      {repo.name}
                    </span>
                    {repo.language && <span className="text-sm text-muted-foreground">{repo.language}</span>}
                    <span className="ml-auto font-medium">
                      <Stars count={repo.stars} />
                    </span>
                  </span>
                  <span className={DESCRIPTION}>{repo.description}</span>
                  <span className="sr-only"> ({t("links.opensNewWindow")})</span>
                </a>
              </li>
            ))
          : // The same rows without data, so the project list below never moves.
            Array.from({ length: MAX_REPOS }, (_, i) => (
              <li key={i} className={ROW}>
                <span className="text-sm leading-6 text-muted-foreground">
                  {i > 0 ? "\u00a0" : status === "loading" ? t("release.loading") : t("projects.repoListUnavailable")}
                </span>
                <span className={DESCRIPTION} />
              </li>
            ))}
      </ul>
    </PanelShell>
  );
}
