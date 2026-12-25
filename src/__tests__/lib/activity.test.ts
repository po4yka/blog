import { describe, expect, it } from "vitest";
import { buildCalendar, levelRanges, levelScale, localDayKey, TOTAL_DAYS } from "@/lib/activity";

describe("buildCalendar", () => {
  // Wednesday 2026-10-28, local time.
  const now = new Date(2026, 9, 28, 15, 0);

  it("covers WEEKS whole Sunday-first weeks ending this Saturday, with later days marked future", () => {
    const cells = buildCalendar([], now);
    expect(cells).toHaveLength(TOTAL_DAYS);
    expect(new Date(`${cells[0]!.date}T12:00`).getDay()).toBe(0);
    expect(cells.at(-1)!.date).toBe("2026-10-31");
    expect(cells.filter((c) => c.future).map((c) => c.date)).toEqual(["2026-10-29", "2026-10-30", "2026-10-31"]);
    expect(cells.findLast((c) => !c.future)!.label).toBe("OCT 28");
  });

  it("places each day's count on its date and gives the busiest day the darkest level", () => {
    const cells = buildCalendar([{ date: "2026-10-27", count: 2 }, { date: "2026-10-26", count: 4 }], now);
    const byDate = (date: string) => cells.find((c) => c.date === date)!;
    expect(byDate("2026-10-27")).toMatchObject({ count: 2, level: 1 });
    expect(byDate("2026-10-26")).toMatchObject({ count: 4, level: 4 });
    expect(byDate("2026-10-25")).toMatchObject({ count: 0, level: 0 });
  });

  it("formats local day keys with zero padding", () => {
    expect(localDayKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});

describe("levelScale", () => {
  const levels = (counts: number[]) => counts.map(levelScale(counts));

  it("splits the active days into four equal groups when one day is far above the rest", () => {
    // Shape of the real year: a long tail with one extreme day.
    const counts = [...Array.from({ length: 99 }, (_, i) => i + 1), 1728];
    const used = levels(counts);
    for (const level of [1, 2, 3, 4]) expect(used.filter((l) => l === level)).toHaveLength(25);
  });

  it("does not count idle days when it splits the active ones", () => {
    const active = [10, 20, 30, 40];
    expect(levels([...Array<number>(300).fill(0), ...active]).slice(300)).toEqual([1, 2, 3, 4]);
  });

  it("keeps few active days apart, with the busiest at 4", () => {
    expect(levels([])).toEqual([]);
    expect(levels([0, 0])).toEqual([0, 0]);
    expect(levels([0, 7])).toEqual([0, 4]);
    expect(levels([1, 3])).toEqual([1, 4]);
    expect(levels([1, 2, 3])).toEqual([1, 2, 4]);
  });

  it("gives equal counts the same level", () => {
    expect(levels([5, 5, 5, 5, 0])).toEqual([4, 4, 4, 4, 0]);
    expect(levels([1, 1, 1, 1, 1, 9])).toEqual([1, 1, 1, 1, 1, 4]);
    expect(levels([1, 9, 9, 9, 9, 9])).toEqual([1, 4, 4, 4, 4, 4]);
  });

  it("never gives a higher count a lighter level", () => {
    const counts = [3, 3, 8, 1, 90, 12, 12, 12, 4, 700, 2, 5];
    const level = levelScale(counts);
    const sorted = [...counts].sort((a, b) => a - b).map(level);
    expect(sorted).toEqual([...sorted].sort((a, b) => a - b));
  });
});

describe("levelRanges", () => {
  const now = new Date(2026, 9, 28, 15, 0);
  const days = (counts: number[]) => counts.map((count, i) => ({ date: localDayKey(new Date(2026, 9, 27 - i)), count }));

  it("names the counts each shade covers", () => {
    expect(levelRanges(buildCalendar(days([1, 2, 3, 4, 5, 6, 7, 800]), now))).toEqual([
      { level: 0, from: 0, to: 0 },
      { level: 1, from: 1, to: 2 },
      { level: 2, from: 3, to: 4 },
      { level: 3, from: 5, to: 6 },
      { level: 4, from: 7, to: 800 },
    ]);
  });

  it("leaves out a shade that no day has", () => {
    expect(levelRanges(buildCalendar(days([5, 5, 5]), now)).map((r) => r.level)).toEqual([0, 4]);
    expect(levelRanges(buildCalendar([], now))).toEqual([{ level: 0, from: 0, to: 0 }]);
  });
});
