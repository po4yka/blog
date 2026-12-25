import type { ChangelogRelease } from "@/types";

export interface ChangelogMonth {
  /** "2026-11" */
  month: string;
  releases: ChangelogRelease[];
}

/** The open list at the top of /changelog holds at least this many entries. */
const RECENT_ENTRIES = 12;

/**
 * Newest releases, never cut in the middle, until they hold `min` entries;
 * every older release goes into its calendar month. The threshold counts
 * entries, not releases or months, because a release has 1 to 30 of them.
 */
export function splitReleases(
  releases: ChangelogRelease[],
  min: number = RECENT_ENTRIES,
): { recent: ChangelogRelease[]; older: ChangelogMonth[] } {
  let entries = 0;
  let cut = 0;
  while (cut < releases.length && entries < min) {
    entries += releases[cut]!.entries.length;
    cut += 1;
  }
  const older: ChangelogMonth[] = [];
  for (const release of releases.slice(cut)) {
    const month = release.date.slice(0, 7);
    const last = older.at(-1);
    if (last?.month === month) last.releases.push(release);
    else older.push({ month, releases: [release] });
  }
  return { recent: releases.slice(0, cut), older };
}

/** Releases with only the entries of one type; a release left with none is dropped. */
export function filterReleases(releases: ChangelogRelease[], type: string): ChangelogRelease[] {
  if (type === "all") return releases;
  return releases
    .map((r) => ({ ...r, entries: r.entries.filter((e) => e.type === type) }))
    .filter((r) => r.entries.length > 0);
}

/** "2026-11" as "November 2026" and "Ноябрь 2026". */
export function monthLabel(month: string): { en: string; ru: string } {
  const date = new Date(`${month}-01T00:00:00Z`);
  const name = (locale: string): string => {
    const text = date.toLocaleDateString(locale, { month: "long", timeZone: "UTC" });
    return `${text.charAt(0).toUpperCase()}${text.slice(1)} ${date.getUTCFullYear()}`;
  };
  return { en: name("en-US"), ru: name("ru-RU") };
}
