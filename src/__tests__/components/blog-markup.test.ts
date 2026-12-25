import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BlogListIsland } from "@/components/blog/BlogListIsland";
import { PostFooter } from "@/components/blog/PostFooter";
import { PostHeader } from "@/components/blog/PostHeader";
import { PostPager } from "@/components/blog/PostPager";
import { PostRow } from "@/components/blog/PostRow";
import type { PostMeta } from "@/components/blog/types";
import { MIN_POSTS_FOR_FILTERS } from "@/lib/blog/filter";
import type { BlogPostMeta } from "@/types";

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);

const meta: PostMeta = {
  title: "Hello",
  date: "Apr 2026",
  isoDate: "2026-04-01",
  summary: "s",
  tags: ["rag"],
  category: "AI",
};

describe("PostHeader", () => {
  const header = (post: Partial<PostMeta> = {}, minutes = 7) =>
    html(createElement(PostHeader, { post: { ...meta, ...post }, slug: "hello", lang: "en", minutes }));

  it("renders header > h1, a <time datetime> and the reading time", () => {
    const out = header();
    expect(out).toMatch(/^<header[^>]*><h1/);
    expect(out).toMatch(/<time datetime="2026-04-01"/i);
    expect(out).toContain("7 min");
  });

  it("holds no links: tags and the Markdown and RSS twins are in the footer", () => {
    expect(header()).not.toContain("<a ");
  });

  it("omits datetime when there is no ISO date, and the reading time while it is unknown", () => {
    const out = header({ isoDate: undefined }, 0);
    expect(out).not.toMatch(/<time datetime/i);
    expect(out).toContain("<time");
    expect(out).not.toContain("min");
  });

  it("shows the updated date only when it differs", () => {
    expect(header({ isoDateModified: "2026-04-01" }).match(/<time/g)).toHaveLength(1);
    const changed = header({ isoDateModified: "2026-05-02" });
    expect(changed.match(/<time/g)).toHaveLength(2);
    expect(changed).toContain("May 2026");
  });
});

describe("PostFooter", () => {
  it("links the category, the tags and the machine-readable twins", () => {
    const out = html(createElement(PostFooter, { post: { ...meta, tags: ["rag", "on device"] }, slug: "hello", lang: "en", listHref: "/blog" }));
    expect(out).toContain('href="/blog?category=AI"');
    expect(out).toContain('href="/blog?tag=rag"');
    expect(out).toContain('href="/blog?tag=on%20device"');
    expect(out).toContain('href="/blog/hello.md"');
    expect(out).toContain('href="/rss.xml"');
  });

  it("uses the Russian list and feed on a Russian post", () => {
    const out = html(createElement(PostFooter, { post: meta, slug: "hello", lang: "ru", listHref: "/blog/ru" }));
    expect(out).toContain('href="/blog/ru?tag=rag"');
    expect(out).toContain('href="/rss.ru.xml"');
  });
});

describe("PostPager", () => {
  it("renders only the index link between two empty slots when prev and next are null", () => {
    const out = html(createElement(PostPager, { prev: null, next: null, lang: "en", listHref: "/blog" }));
    // Both slots hold the three-column grid on wide screens and collapse on phones.
    expect(out.match(/<span aria-hidden="true" class="hidden sm:block"><\/span>/g)).toHaveLength(2);
    expect(out.match(/<a /g)).toHaveLength(1);
    expect(out).toContain('href="/blog"');
  });

  it("links prev and next with language-aware urls", () => {
    const out = html(
      createElement(PostPager, {
        prev: { slug: "p", title: "Prev", date: "Jan 2026" },
        next: { slug: "n", title: "Next", date: "Feb 2026" },
        lang: "ru",
        listHref: "/blog/ru",
      }),
    );
    expect(out).toContain('href="/blog/ru/p"');
    expect(out).toContain('href="/blog/ru/n"');
    expect(out).toContain("sm:justify-end");
    expect(out).toContain("sm:text-right");
  });
});

describe("PostRow", () => {
  const row: BlogPostMeta = {
    slug: "hello",
    title: "Hello",
    date: "Apr 2026",
    summary: "Sum",
    tags: [],
    category: "AI",
    readingTime: 4,
    featured: true,
  };

  it("renders the en link, the title, the whole summary and the reading time", () => {
    const out = html(createElement(PostRow, { post: row, lang: "en", minLabel: "min" }));
    expect(out).toContain('href="/blog/hello"');
    expect(out).toContain("Hello");
    expect(out).toContain("Sum");
    expect(out).not.toContain("line-clamp");
    expect(out).toContain("4 min");
  });

  it("does not mark a featured post", () => {
    const row2 = (featured: boolean) => html(createElement(PostRow, { post: { ...row, featured }, lang: "en", minLabel: "min" }));
    expect(row2(true)).toBe(row2(false));
  });

  it("renders the ru link and the given label", () => {
    const out = html(createElement(PostRow, { post: row, lang: "ru", minLabel: "мин" }));
    expect(out).toContain('href="/blog/ru/hello"');
    expect(out).toContain("4 мин");
  });
});

describe("BlogListIsland", () => {
  const posts = (n: number): BlogPostMeta[] =>
    Array.from({ length: n }, (_, i) => ({ slug: `p${i}`, title: `P${i}`, date: "Apr 2026", summary: "Sum", tags: ["rag"], category: "AI" }));
  const list = (n: number, lang = "en") => html(createElement(BlogListIsland, { posts: posts(n), categories: ["All", "AI"], lang }));

  it("shows the category and tag controls only from MIN_POSTS_FOR_FILTERS posts", () => {
    const few = list(MIN_POSTS_FOR_FILTERS - 1);
    expect(few).not.toContain("<button");
    expect(few).not.toContain("#rag");
    const enough = list(MIN_POSTS_FOR_FILTERS);
    expect(enough).toContain('aria-label="Filter by category"');
    expect(enough).toMatch(/<button[^>]*>#rag<\/button>/);
  });

  it("links the feed in the language of the page", () => {
    expect(list(2)).toMatch(/<a href="\/rss\.xml"[^>]*>RSS feed<\/a>/);
    expect(list(2, "ru")).toMatch(/<a href="\/rss\.ru\.xml"[^>]*>RSS-лента<\/a>/);
  });
});
