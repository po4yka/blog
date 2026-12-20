import { postDate, categoryLabel } from "@/lib/blog/format";
import { blogPostsMeta as blogPosts } from "@/data/blogMeta";
import type { BlogPostMeta } from "@/types";
import { blogUrl, type Locale } from "@/lib/i18n";
import { readingMinutes } from "@/lib/reading";
import { PanelShell } from "./_helpers";
import { T } from "@/components/ui/T";

/** The latest post in one language; html[data-locale] shows one row. */
function PostLink({ post, lang }: { post: BlogPostMeta; lang: Locale }) {
  const minutes = readingMinutes(post);
  const iso = post.isoDate ?? undefined;
  const primaryTag = post.tags[0];

  return (
    <a
      href={blogUrl(lang, post.slug)}
      className="block group relative px-5 py-3.5"
      data-l={lang}
      lang={lang}
    >
      <p className="display-serif display-serif-row text-foreground leading-snug wrap-anywhere group-hover:underline underline-offset-4">
        {post.title}
      </p>

      <p className="mt-2 text-muted-foreground font-sans text-sm leading-relaxed">
        {post.summary}
      </p>

      <div className="mt-3 flex items-center gap-2 flex-wrap text-label text-muted-foreground-dim">
        {iso ? (
          <time dateTime={iso}>{postDate(post, lang).toUpperCase()}</time>
        ) : (
          <span>{postDate(post, lang).toUpperCase()}</span>
        )}
        {minutes !== null && (
          <>
            <span aria-hidden="true">·</span>
            <span>
              {minutes} <span className="uppercase"><T k="blogPost.min" /></span>
            </span>
          </>
        )}
        {primaryTag && (
          <>
            <span aria-hidden="true">·</span>
            <span>#{primaryTag.toLowerCase().replace(/\s+/g, "-")}</span>
          </>
        )}
        <span
          aria-hidden="true"
          className="ml-auto group-hover:text-foreground transition-colors duration-150 select-none"
        >
          <span className="uppercase"><T k="hero.latestPostRead" /></span> →
        </span>
      </div>
    </a>
  );
}

export function LatestPostPanel({ delay = 0 }: { delay?: number }) {
  const latest = blogPosts[0];
  if (!latest) return null;

  // Same slug in both languages; an untranslated post shows its English entry in both.
  const byLang = (lang: Locale): BlogPostMeta =>
    blogPosts.find((p) => p.slug === latest.slug && (p.lang ?? "en") === lang) ?? latest;

  return (
    <PanelShell
      label={<T k="hero.latestPostLabel" />}
      labelRight={
        <>
          <span data-l="en">{byLang("en").category}</span>{" "}
          <span data-l="ru" lang="ru">
            {categoryLabel(byLang("ru").category, "ru")}
          </span>
        </>
      }
      delay={delay}
    >
      <PostLink post={byLang("en")} lang="en" />
      <PostLink post={byLang("ru")} lang="ru" />
    </PanelShell>
  );
}
