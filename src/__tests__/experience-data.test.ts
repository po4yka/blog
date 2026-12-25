import { describe, expect, it } from "vitest";
import { roles } from "@/data/experienceData";

describe("experience data", () => {
  it("English and Russian carry the same number of highlights", () => {
    for (const role of roles) expect(role.ru.highlights, role.id).toHaveLength(role.highlights?.length ?? 0);
  });

  it("a home page summary exists in both languages and stays one short line", () => {
    // Experience.tsx shows the first three roles.
    for (const role of roles.slice(0, 3)) {
      for (const summary of [role.summary, role.ru.summary]) {
        expect(summary, role.id).toBeTruthy();
        expect(summary!.length, summary).toBeLessThanOrEqual(73);
      }
    }
  });
});
