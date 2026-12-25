import { postDate } from "@/lib/blog/format";
import { Fragment } from "react";
import { blogPostsMeta as blogPosts } from "@/data/blogMeta";
import { Tag } from "./Terminal";
import { SectionHeader } from "./SectionHeader";
import { T, TCount } from "./ui/T";
import { blogUrl, t, type Locale } from "@/lib/i18n";

interface GroupedPost {
  slug: string;
  date: string;
  isoDate?: string;
  langs: Partial<Record<Locale, { title: string; summary: string }>>;
}

// A post is "new" based on publish recency, not the editorial `featured` flag
// (which marks curated posts and can point at an older entry). The section is
// static, so "now" is the build time; every deploy refreshes it.
const NEW_WINDOW_DAYS = 45;
function isRecentlyPublished(isoDate?: string): boolean {
  if (!isoDate) return false;
  const published = new Date(isoDate).getTime();
  if (Number.isNaN(published)) return false;
  const ageInDays = (Date.now() - published) / 86_400_000;
  return ageInDays >= 0 && ageInDays <= NEW_WINDOW_DAYS;
}

function groupPosts() {
  const bySlug = new Map<string, GroupedPost>();
  for (const p of blogPosts) {
    const lang = ((p as { lang?: string }).lang ?? "en") as Locale;
    let group = bySlug.get(p.slug);
    if (!group) {
      group = { slug: p.slug, date: p.date, isoDate: p.isoDate, langs: {} };
      bySlug.set(p.slug, group);
    }
    group.langs[lang] = { title: p.title, summary: p.summary };
  }
  return { previewPosts: [...bySlug.values()].slice(0, 3), totalPosts: bySlug.size };
}

const ROW_CLASS =
  "group block py-5 -mx-2 px-2 hover:bg-card transition-colors duration-150 rounded-[2px]";

/** One post row in one language: the date, the title in the blog serif and the summary. */
function PreviewRow({ post, lang, dataL }: { post: GroupedPost; lang: Locale; dataL?: Locale }) {
  const entry = post.langs[lang];
  return (
    <a href={blogUrl(lang, post.slug)} className={ROW_CLASS} data-l={dataL} lang={lang}>
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="text-muted-foreground font-mono text-label">{postDate(post, lang)}</span>
        {isRecentlyPublished(post.isoDate) && (
          <Tag variant="highlight">
            <T k="blogPreview.new" />
          </Tag>
        )}
      </div>
      {/* Title in the blog voice, one step below the /blog index titles. */}
      <h3 className="mt-2 m-0 display-serif display-serif-row text-foreground/85 group-hover:text-foreground transition-colors duration-(--dur-fast) inline-block relative max-w-[46rem]">
        {entry?.title ?? post.slug}
        <span className="blog-underline absolute left-0 right-0 bottom-[-0.15em] h-[2px]" />
      </h3>
      {entry && (
        <p className="mt-2 text-[0.9375rem] leading-[1.6] text-muted-foreground max-w-[56ch]">{entry.summary}</p>
      )}
    </a>
  );
}

/** Server-only (no client directive): static HTML with both languages, no JS. */
export function BlogPreview() {
  const { previewPosts, totalPosts } = groupPosts();
  if (previewPosts.length === 0) return null;

  return (
    <section id="blog-preview" aria-labelledby="blog-heading" className="space-y-5">
      <SectionHeader
        number="06"
        label="WRITING"
        heading={<T k="blogPreview.heading" />}
        meta={<TCount n={totalPosts} forms={{ en: ["post", "posts"], ru: ["пост", "поста", "постов"] }} />}
        id="blog-heading"
      />
      <div className="col-body space-y-0">
        {previewPosts.map((post) => (
          // The border sits on the wrapper, so the last post keeps last:border-b-0
          // whichever language anchor is visible.
          <div key={post.slug} className="border-b border-border last:border-b-0">
            {post.langs.ru && post.langs.en ? (
              <>
                <PreviewRow post={post} lang="en" dataL="en" />
                <PreviewRow post={post} lang="ru" dataL="ru" />
              </>
            ) : (
              <PreviewRow post={post} lang={post.langs.en ? "en" : "ru"} />
            )}
          </div>
        ))}
      </div>

      <div className="col-body pt-1">
        {(["en", "ru"] as const).map((lang) => (
          <Fragment key={lang}>
            <a
              href={blogUrl(lang)}
              data-l={lang}
              lang={lang === "ru" ? "ru" : undefined}
              className="text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors duration-200 inline-flex items-center min-h-[44px] font-mono text-mono-sm"
            >
              {/* The accessible name starts with the visible text (WCAG 2.5.3). */}
              {t(lang, "blogPreview.viewAll")}
              <span className="sr-only">
                {" — "}
                {t(lang, "blogPreview.viewAllLabel")}
              </span>
            </a>{" "}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
