import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BlogPreview } from "@/components/BlogPreview";
import { blogPostsMeta } from "@/data/blogMeta";
import { pluralize } from "@/lib/plural";

const out = renderToStaticMarkup(createElement(BlogPreview));

describe("BlogPreview", () => {
  it("has the post count in both languages", () => {
    const n = new Set(blogPostsMeta.map((post) => post.slug)).size;
    const forms = { en: ["post", "posts"] as [string, string], ru: ["пост", "поста", "постов"] as [string, string, string] };
    expect(out).toContain(`<span data-l="en">${pluralize(n, "en", forms)}</span>`);
    expect(out).toContain(`<span data-l="ru" lang="ru">${pluralize(n, "ru", forms)}</span>`);
  });
});
