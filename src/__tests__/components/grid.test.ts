import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const scrollCss = readFileSync("src/styles/scroll.css", "utf8");
const tokensCss = readFileSync("src/styles/tokens.css", "utf8");

describe("scroll.css", () => {
  it("draws rules on scroll only where view() exists, motion is allowed and not turned off", () => {
    const supports = scrollCss.indexOf("@supports (animation-timeline: view())");
    const media = scrollCss.indexOf("@media screen and (prefers-reduced-motion: no-preference)");
    const subject = scrollCss.indexOf("view-timeline: --section-rule block;");
    const rule = scrollCss.indexOf(':root:not([data-motion="reduce"]) .rule-scroll');
    const timeline = scrollCss.indexOf("animation-timeline: --section-rule;");
    expect(supports).toBeGreaterThanOrEqual(0);
    expect(media).toBeGreaterThan(supports);
    expect(subject).toBeGreaterThan(media);
    expect(rule).toBeGreaterThan(subject);
    expect(timeline).toBeGreaterThan(rule);
    // The 1px rule is never its own subject: that would give a sub-pixel scroll range.
    expect(scrollCss).not.toMatch(/animation-timeline:\s*view\(\);/);
  });
});

describe("tokens.css grid", () => {
  it("defines the 1240px shell with 12 columns", () => {
    expect(tokensCss).toContain("--grid-max: 1240px;");
    expect(tokensCss).toContain("--grid-cols: 12;");
  });

  it("steps the gutter like the old px-6 md:px-10 lg:px-12", () => {
    expect(tokensCss).toMatch(/--grid-pad: 1\.5rem;/);
    expect(tokensCss).toMatch(/min-width: 768px\)[^}]*--grid-pad: 2\.5rem;/);
    expect(tokensCss).toMatch(/min-width: 1024px\)[^}]*--grid-pad: 3rem;/);
  });
});
