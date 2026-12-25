import { useLocale } from "@/stores/settingsStore";
import type { Locale } from "@/lib/i18n";
import { formatIsoDate, isUpdated, postDate, postTitleStyle } from "@/lib/blog/format";
import type { PostMeta } from "./types";

/**
 * Title and one line of facts, so the article text starts on the first screen
 * of a phone. Everything else about the post is in PostFooter.
 */
export function PostHeader({
  post,
  slug,
  lang,
  minutes,
}: {
  post: PostMeta;
  slug: string;
  lang: Locale;
  /** Reading time; 0 while it is not known. */
  minutes: number;
}) {
  const { t } = useLocale();

  return (
    <header className="mb-8" style={{ maxWidth: "46rem" }}>
      <h1 className="display-2 display-serif text-foreground" style={postTitleStyle(slug)}>
        {post.title}
      </h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 label-meta">
        <time {...(post.isoDate ? { dateTime: post.isoDate } : {})}>{postDate(post, lang)}</time>
        {isUpdated(post) && (
          <>
            <Dot />
            <span>
              {t("blogPost.updated")}{" "}
              <time dateTime={post.isoDateModified}>{formatIsoDate(post.isoDateModified!, lang)}</time>
            </span>
          </>
        )}
        {minutes > 0 && (
          <>
            <Dot />
            <span>
              {minutes} {t("blogPost.min")}
            </span>
          </>
        )}
      </div>
    </header>
  );
}

/** Shown from sm up: on a phone the line can wrap, and a dot then hangs at its end. */
function Dot() {
  return (
    <span aria-hidden="true" className="hidden sm:inline">
      ·
    </span>
  );
}
