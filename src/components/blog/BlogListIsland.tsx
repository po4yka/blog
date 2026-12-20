import { useEffect } from "react";
import { m, AnimatePresence } from "motion/react";
import { Cmd, Em } from "@/components/Terminal";
import { SectionHeader } from "@/components/SectionHeader";
import { MotionProvider } from "@/components/MotionProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { PageLocaleProvider, useLocale } from "@/stores/settingsStore";
import type { BlogPostMeta } from "@/types";

import { pluralize } from "@/lib/plural";
import { ease, duration, stagger } from "@/lib/motion";
import { BlogStats } from "./BlogStats";
import { ActiveTagChip, CategoryFilter } from "./Filters";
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
  useCoverArrival();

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
        <Cmd>
          ls <Em>posts</Em>
        </Cmd>

        <CategoryFilter categories={categories} activeCategory={activeCategory} onSelect={setActiveCategory} />

        {activeTag && <ActiveTagChip tag={activeTag} onClear={clearTag} />}

        {/* Announces the result count after a filter change (live regions skip their first render). */}
        <p role="status" className="sr-only">
          {filtered.length === 0 ? t("blog.noPosts") : pluralize(filtered.length, locale, POST_FORMS)}
        </p>

        {/* Posts list — flat, no OperatorPanel wrapping */}
        <div>
          {/* initial={false}: the server HTML and first render show the list at
              full opacity; only later filter changes fade. */}
          <AnimatePresence mode="wait" initial={false}>
            <m.ul
              key={`${activeCategory}|${activeTag ?? ""}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: duration.fast }}
              className="list-none m-0 p-0"
            >
              {filtered.map((post, i) => (
                <m.li
                  key={post.slug}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: duration.fast, delay: Math.min(i, 5) * stagger.list, ease }}
                >
                  <PostRow
                    post={post}
                    lang={locale}
                    featuredLabel={t("blog.featured")}
                    minLabel={t("blogPost.min")}
                  />
                </m.li>
              ))}
            </m.ul>
          </AnimatePresence>
          {filtered.length === 0 && (
            <p>{t("blog.noPosts")}{" "}
              <button type="button" className="min-h-11 underline cursor-pointer" onClick={clearFilters}>
                {locale === "ru" ? "Сбросить фильтры" : "Clear filters"}
              </button>
            </p>
          )}
        </div>
      </div>

      {/* Blog stats */}
      <BlogStats posts={posts} activeTag={activeTag} onTagClick={selectTag} />
    </div>
    </MotionProvider>
    </ErrorBoundary>
  );
}

/**
 * A post opened from this list morphs its cover out of the row's strip
 * (transitions.css), so the header cover must not print in again: mark the
 * incoming document before the swap (theme.css, html[data-cover-arrived]).
 */
function useCoverArrival() {
  useEffect(() => {
    const onBeforeSwap = (e: Event) => {
      const next = (e as Event & { newDocument?: Document }).newDocument;
      const slug = next?.querySelector<SVGElement>(".cover-header[data-cover-slug]")?.dataset.coverSlug;
      // Without view transitions there is no morph, so the cover prints in as usual.
      if (next && slug && "startViewTransition" in document && document.querySelector(`.cover-strip[data-cover-slug="${CSS.escape(slug)}"]`)) {
        next.documentElement.dataset.coverArrived = "";
      }
    };
    document.addEventListener("astro:before-swap", onBeforeSwap);
    return () => document.removeEventListener("astro:before-swap", onBeforeSwap);
  }, []);
}
