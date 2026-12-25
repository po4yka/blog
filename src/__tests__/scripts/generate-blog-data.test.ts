import { describe, expect, it } from "vitest";
import { countWords } from "../../../scripts/generate-blog-data";

describe("countWords", () => {
  it("counts Cyrillic words, not only Latin ones", () => {
    expect(countWords("Сеть не сломана, она просто здесь")).toBe(6);
    expect(countWords("RAG ломается раньше, чем кажется")).toBe(5);
  });

  it("leaves code out", () => {
    expect(countWords("code `inline` stays out\n```\nfenced block\n```")).toBe(3);
  });
});
