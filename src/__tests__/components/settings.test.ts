import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Settings } from "@/components/SettingsIsland";

describe("Settings", () => {
  it("shows the system theme with no space inside the brackets, in both languages", () => {
    const out = renderToStaticMarkup(createElement(Settings));
    expect(out).toContain(">system (light)</span>");
    expect(out).toContain(">системная (светлая)</span>");
  });
});
