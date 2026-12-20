import { useSyncExternalStore } from "react";
import type { BlogPostMeta } from "@/types";
import { ALL_CATEGORY, filterPosts, readTagParam, withTagParam } from "@/lib/blog/filter";

function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener("blog:filter", notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener("blog:filter", notify);
  };
}

export function usePostFilters(posts: BlogPostMeta[]) {
  const search = useSyncExternalStore(subscribe, () => location.search, () => "");
  const category = new URLSearchParams(search).get("category");
  const tag = readTagParam(search);
  const activeCategory = category && posts.some((p) => p.category === category) ? category : ALL_CATEGORY;
  const activeTag = tag && posts.some((p) => p.tags.includes(tag)) ? tag : null;

  function select(nextCategory: string, nextTag: string | null) {
    const url = new URL(withTagParam(location.href, nextTag));
    if (nextCategory === ALL_CATEGORY) url.searchParams.delete("category");
    else url.searchParams.set("category", nextCategory);
    if (url.href === location.href) return;
    history.pushState(history.state, "", url);
    window.dispatchEvent(new Event("blog:filter"));
  }

  return {
    activeCategory,
    activeTag,
    setActiveCategory: (value: string) => select(value, activeTag),
    selectTag: (value: string) => select(activeCategory, value),
    clearTag: () => select(activeCategory, null),
    clearFilters: () => select(ALL_CATEGORY, null),
    filtered: filterPosts(posts, activeCategory, activeTag),
  };
}
