import { blogPostsMeta } from "../../src/data/blogMeta";
import { MIN_POSTS_FOR_FILTERS } from "../../src/lib/blog/filter";

/** Whether /blog has enough posts to show its category and tag controls; the tests that click them run from then on. */
export const FILTERS_SHOWN = blogPostsMeta.filter((p) => p.lang === "en").length >= MIN_POSTS_FOR_FILTERS;
