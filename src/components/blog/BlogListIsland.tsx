import { SectionHeader } from "@/components/SectionHeader";
import { MotionProvider } from "@/components/MotionProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { PageLocaleProvider, useLocale } from "@/stores/settingsStore";
import type { BlogPostMeta } from "@/types";

import { ALL_CATEGORY, MIN_POSTS_FOR_FILTERS } from "@/lib/blog/filter";
import { categoryLabel, feedUrl } from "@/lib/blog/format";
import { pluralize } from "@/lib/plural";
import { BlogStats } from "./BlogStats";
import { ActiveFilterChip, CategoryFilter } from "./Filters";
import { PostRow } from "./PostRow";
import { usePostFilters } from "./usePostFilters";

interface BlogListIslandProps {
  posts: BlogPostMeta[];
  categories: string[];
  lang?: string;
}

const POST_FORMS: Parameters<typeof pluralize>[2] = {
  en: ["post", "posts"],
  ru: ["пост", "поста", "постов"],
};

export function BlogListIsland(props: BlogListIslandProps) {
  return (
    <PageLocaleProvider value={props.lang === "ru" ? "ru" : "en"}>
      <BlogList {...props} />
    </PageLocaleProvider>
  );
}

function BlogList({ posts, categories }: BlogListIslandProps) {
  const { t, locale } = useLocale();
  const { activeCategory, setActiveCategory, activeTag, selectTag, clearTag, clearFilters, filtered } =
    usePostFilters(posts);
  const showFilters = posts.length >= MIN_POSTS_FOR_FILTERS;

  return (
    <ErrorBoundary>
    <MotionProvider>
    <div className="space-y-12 md:space-y-14">
      <SectionHeader
        level={1}
        number="07"
        label="WRITING"
        heading={t("blog.heading")}
        meta={pluralize(posts.length, locale, POST_FORMS)}
      />

      {/* Post listing */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-x-6">
          {showFilters && (
            <CategoryFilter categories={categories} activeCategory={activeCategory} onSelect={setActiveCategory} />
          )}
          <a
            href={feedUrl(locale)}
            className="inline-flex items-center min-h-11 md:min-h-0 font-mono text-mono-sm text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors duration-150"
          >
            {t("blog.rss")}
          </a>
        </div>

        {/* With the controls hidden, a category from a link needs its own way out. */}
        {!showFilters && activeCategory !== ALL_CATEGORY && (
          <ActiveFilterChip label={categoryLabel(activeCategory, locale)} onClear={() => setActiveCategory(ALL_CATEGORY)} />
        )}
        {activeTag && <ActiveFilterChip label={`#${activeTag}`} onClear={clearTag} />}

        {/* Announces the result count after a filter change (live regions skip their first render). */}
        <p role="status" className="sr-only">
          {filtered.length === 0 ? t("blog.noPosts") : pluralize(filtered.length, locale, POST_FORMS)}
        </p>

        {/* Update rows in the same render as the filters. A delayed exit moves
            the tag buttons below the list between pointer down and pointer up. */}
        <div>
          <ul className="list-none m-0 p-0">
            {filtered.map((post) => (
              <li key={post.slug}>
                <PostRow post={post} lang={locale} minLabel={t("blogPost.min")} />
              </li>
            ))}
          </ul>
          {filtered.length === 0 && (
            <p>{t("blog.noPosts")}{" "}
              <button type="button" className="min-h-11 underline cursor-pointer" onClick={clearFilters}>
                {locale === "ru" ? "Сбросить фильтры" : "Clear filters"}
              </button>
            </p>
          )}
        </div>
      </div>

      {showFilters && <BlogStats posts={posts} activeTag={activeTag} onTagClick={selectTag} />}
    </div>
    </MotionProvider>
    </ErrorBoundary>
  );
}
