import type { Locale } from "@/lib/i18n";

export const WEEKS = 53; // a year, as on the GitHub profile graph
export const DAYS_PER_WEEK = 7;
export const TOTAL_DAYS = WEEKS * DAYS_PER_WEEK;

/** Noun forms for `pluralize` in the sparkline (public events). */
export const EVENT_FORMS = {
  en: ["event", "events"] as [string, string],
  ru: ["событие", "события", "событий"] as [string, string, string],
};

/** Noun forms for `pluralize` in the heatmap (GitHub contributions). */
export const CONTRIBUTION_FORMS = {
  en: ["contribution", "contributions"] as [string, string],
  ru: ["вклад", "вклада", "вкладов"] as [string, string, string],
};

/** YYYY-MM-DD in the visitor's time zone, so a cell's key matches its label. */
export function localDayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** "OCT 28" / "28 ОКТ.", upper-cased to match the panels' mono readouts. */
export function shortDay(d: Date, locale: Locale = "en"): string {
  return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(d).toLocaleUpperCase(locale);
}

export function shortMonth(d: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, { month: "short" }).format(d);
}

/** Short weekday name for a Sunday-first index (0 = Sunday). */
export function shortWeekday(day: number, locale: Locale): string {
  // 2023-01-01 was a Sunday.
  return new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(2023, 0, 1 + day));
}

/** Parse a local YYYY-MM-DD key back to a local Date. */
export function dayFromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y!, m! - 1, d);
}

export type Level = 0 | 1 | 2 | 3 | 4;

export interface DayCell {
  date: string; // YYYY-MM-DD, local
  count: number;
  level: Level;
  label: string; // "MAR 14" in the requested locale
  future: boolean;
}

/** WEEKS of days, Sunday-first columns, ending on the Saturday of this week.
 *  Days after today are kept as `future` so the columns stay whole. */
export function buildCalendar(days: Array<{ date: string; count: number }>, now = new Date(), locale: Locale = "en"): DayCell[] {
  const counts = new Map(days.map((d) => [d.date, d.count]));

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const last = new Date(today);
  last.setDate(last.getDate() + (DAYS_PER_WEEK - 1 - today.getDay()));

  const cells: DayCell[] = [];
  for (let i = TOTAL_DAYS - 1; i >= 0; i--) {
    const d = new Date(last);
    d.setDate(d.getDate() - i);
    const date = localDayKey(d);
    cells.push({
      date,
      count: counts.get(date) ?? 0,
      level: 0,
      label: shortDay(d, locale),
      future: d > today,
    });
  }

  const level = levelScale(cells.map((c) => c.count));
  for (const cell of cells) cell.level = level(cell.count);
  return cells;
}

/**
 * Shades by rank, not by share of the maximum: levels 1 to 4 split at the
 * quartiles of the active days, so one extreme day cannot push every other day
 * into the lightest shade. Equal counts always share a level. The busiest day
 * is always 4, also when there are too few active days (or too many equal
 * ones) for the quartiles to reach it.
 */
export function levelScale(counts: number[]): (count: number) => Level {
  const active = counts.filter((c) => c > 0).sort((a, b) => a - b);
  // Nearest-rank quantile: always the count of a real day.
  const quantile = (q: number) => active[Math.ceil(active.length * q) - 1] ?? 0;
  const [q1, q2, q3, max] = [quantile(0.25), quantile(0.5), quantile(0.75), quantile(1)];
  return (count) => {
    if (count <= 0) return 0;
    if (count >= max || count > q3) return 4;
    if (count > q2) return 3;
    if (count > q1) return 2;
    return 1;
  };
}

export interface LevelRange {
  level: Level;
  /** Lowest and highest count of the days that have this level. */
  from: number;
  to: number;
}

/** The counts behind each shade, for the legend. A level that no day has is left out. */
export function levelRanges(cells: DayCell[]): LevelRange[] {
  const ranges: LevelRange[] = [];
  for (const { level, count, future } of cells) {
    if (future) continue;
    const range = ranges[level];
    if (!range) ranges[level] = { level, from: count, to: count };
    else {
      range.from = Math.min(range.from, count);
      range.to = Math.max(range.to, count);
    }
  }
  return ranges.filter(Boolean);
}
