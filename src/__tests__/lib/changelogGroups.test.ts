import { describe, expect, it } from "vitest";
import { changelog } from "@/data/changelog";
import { filterReleases, monthLabel, splitReleases } from "@/lib/changelogGroups";
import type { ChangelogRelease } from "@/types";

const release = (date: string, types: string[]): ChangelogRelease => ({
  version: date.replaceAll("-", "."),
  build: 1,
  date,
  entries: types.map((type, i) => ({ type, scope: null, subject: `${date} ${i}`, hash: `${date}-${i}`, breaking: false })) as ChangelogRelease["entries"],
});

const releases = [
  release("2026-12-20", ["feat", "fix"]),
  release("2026-11-27", ["fix"]),
  release("2026-11-03", ["feat", "feat"]),
  release("2026-10-31", ["perf"]),
  release("2026-10-01", ["fix"]),
];

describe("splitReleases", () => {
  it("keeps whole releases open until they hold the minimum, then groups the rest by month", () => {
    const { recent, older } = splitReleases(releases, 3);
    expect(recent.map((r) => r.date)).toEqual(["2026-12-20", "2026-11-27"]);
    expect(older.map((m) => [m.month, m.releases.map((r) => r.date)])).toEqual([
      ["2026-11", ["2026-11-03"]],
      ["2026-10", ["2026-10-31", "2026-10-01"]],
    ]);
  });

  it("has no month groups when every release fits in the open list", () => {
    expect(splitReleases(releases, 100)).toEqual({ recent: releases, older: [] });
    expect(splitReleases([])).toEqual({ recent: [], older: [] });
  });

  it("keeps every release of the generated changelog exactly once, in order", () => {
    const { recent, older } = splitReleases(changelog);
    expect([...recent, ...older.flatMap((m) => m.releases)]).toEqual(changelog);
    expect(new Set(older.map((m) => m.month)).size).toBe(older.length);
  });
});

describe("filterReleases", () => {
  it("keeps the entries of one type and drops releases left with none", () => {
    expect(filterReleases(releases, "feat").map((r) => [r.date, r.entries.length])).toEqual([
      ["2026-12-20", 1],
      ["2026-11-03", 2],
    ]);
    expect(filterReleases(releases, "all")).toBe(releases);
  });
});

describe("monthLabel", () => {
  it("names the month in both languages", () => {
    expect(monthLabel("2026-11")).toEqual({ en: "November 2026", ru: "Ноябрь 2026" });
  });
});
