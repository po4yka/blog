import { useLocale } from "@/stores/settingsStore";
import { blogUrl, type Locale } from "@/lib/i18n";
import { alsoAsLinks, categoryLabel, pickRelated, postDate } from "@/lib/blog/format";
import { CopyLinkButton, CopyMarkdownButton } from "./CopyButtons";
import type { PostMeta, RelatedPost } from "./types";

const FILTER_LINK_CLASS =
  "hit-44 inline-flex items-center text-muted-foreground hover:text-foreground transition-colors duration-150 no-underline";

// Footer — category, tags and machine-readable twins, author micro-block, related posts
export function PostFooter({
  post,
  slug,
  lang,
  listHref,
  related,
}: {
  post: PostMeta;
  slug: string;
  lang: Locale;
  listHref: string;
  related?: RelatedPost[];
}) {
  const { t } = useLocale();
  const relatedPosts = pickRelated(related);

  return (
    <div className="mt-8 pt-4 border-t border-border space-y-6" style={{ maxWidth: "46rem" }}>
      <div className="flex flex-col gap-4">
        <div className="label-meta text-muted-foreground-dim">
          {t("blogPost.category")}{" "}
          <a href={`${listHref}?category=${encodeURIComponent(post.category)}`} className={FILTER_LINK_CLASS}>
            {categoryLabel(post.category, lang)}
          </a>
        </div>
        <ul
          role="list"
          aria-label={t("blogPost.tags")}
          className="flex flex-wrap items-center gap-x-3 gap-y-4 sm:gap-y-3 list-none m-0 p-0"
        >
          {post.tags.map((tag) => (
            <li key={tag} role="listitem">
              <a href={`${listHref}?tag=${encodeURIComponent(tag)}`} className={`${FILTER_LINK_CLASS} font-mono text-label`}>
                #{tag}
              </a>
            </li>
          ))}
        </ul>
        {/* Machine-readable twins of this post, for coding agents and feed readers. */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-4 sm:gap-y-1 label-meta text-muted-foreground-dim">
          <span>{t("blogPost.alsoAs")}</span>
          {alsoAsLinks(slug, lang).map((f) => (
            <a key={f.label} href={f.href} className={`${FILTER_LINK_CLASS} hover:underline underline-offset-4`}>
              {f.label}
            </a>
          ))}
        </div>
      </div>

      {/* Author row */}
      <div className="space-y-2">
        <div className="font-sans text-[0.9375rem] leading-snug">
          <span className="text-foreground font-medium">{t("hero.name")}</span>
          <span className="text-muted-foreground"> — {t("blogPost.authorRole")}</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-0 sm:gap-y-1 font-mono text-label">
          <a
            href="https://github.com/po4yka"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-11 md:min-h-0 text-muted-foreground hover:text-foreground hover:underline transition-colors duration-150 no-underline"
          >
            github.com/po4yka
            <span className="sr-only"> ({t("links.opensNewWindow")})</span>
          </a>
          <a
            href="https://linkedin.com/in/pochaev-nikita/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-11 md:min-h-0 text-muted-foreground hover:text-foreground hover:underline transition-colors duration-150 no-underline"
          >
            linkedin.com/in/pochaev-nikita
            <span className="sr-only"> ({t("links.opensNewWindow")})</span>
          </a>
          <span className="no-print inline-flex flex-wrap items-center gap-x-4 gap-y-1">
            <CopyLinkButton />
            <CopyMarkdownButton slug={slug} lang={lang} />
          </span>
        </div>
      </div>

      {/* Related posts */}
      {relatedPosts.length > 0 && (
        <div className="space-y-3">
          <div className="label-meta">{t("blogPost.related")}</div>
          <ul className="list-none m-0 p-0 divide-y divide-rule border-t border-b border-rule">
            {relatedPosts.map((rp) => (
              <li key={rp.slug}>
                <a
                  href={blogUrl(lang, rp.slug)}
                  className="group flex flex-col gap-1 py-3 no-underline sm:flex-row sm:items-baseline sm:gap-4"
                >
                  <span className="label-meta text-muted-foreground-dim shrink-0 sm:w-24 truncate">
                    {categoryLabel(rp.category, lang)}
                  </span>
                  <span className="flex-1 font-sans text-[0.9375rem] leading-snug text-foreground/80 group-hover:text-foreground transition-colors duration-150 min-w-0 sm:truncate">
                    {rp.title}
                  </span>
                  <span className="label-meta text-muted-foreground-dim shrink-0 tabular-nums">
                    {rp.isoDate ? <time dateTime={rp.isoDate}>{postDate(rp, lang)}</time> : <span>{postDate(rp, lang)}</span>}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
