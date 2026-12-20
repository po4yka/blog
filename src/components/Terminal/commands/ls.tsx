import { registerCommand } from "@/lib/commands";
import { projects } from "@/data/projectsData";
import { blogPostsMeta as blogPosts } from "@/data/blogMeta";
import { postDate, categoryLabel } from "@/lib/blog/format";
import { postsInLocale } from "@/lib/blog/paths";
import type { Command } from "@/lib/commands";

const ls: Command = {
  name: "ls",
  description: "List directory contents",
  completions: (partial) =>
    ["projects/", "posts/"].filter((c) => c.startsWith(partial)),
  execute: (args, ctx) => {
    const locale = ctx.getLocale() === "ru" ? "ru" : "en";
    const target = args[0]?.replace(/\/$/, "");

    if (!target) {
      return "README.md  projects/  posts/";
    }

    if (target === "projects") {
      return (
        <div className="space-y-0.5">
          {projects.map((p) => (
            <div key={p.slug} className="flex flex-wrap gap-x-4 gap-y-0.5 min-w-0 wrap-anywhere">
              <span className="text-foreground font-medium min-w-0">
                {p.slug}
              </span>
              <span className="text-muted-foreground-dim min-w-0">
                {locale === "ru" ? p.ru.status : p.status}
              </span>
              <span className="text-muted-foreground-dim min-w-0">
                {p.year}
              </span>
              <span className="text-muted-foreground-dim">
                {p.platforms.join(", ")}
              </span>
            </div>
          ))}
        </div>
      );
    }

    if (target === "posts") {
      return (
        <div className="space-y-0.5">
          {postsInLocale(blogPosts, ctx.getLocale()).map((p) => (
            <div key={p.slug} className="flex flex-wrap gap-x-4 gap-y-0.5 min-w-0 wrap-anywhere">
              <span className="text-foreground font-medium min-w-0">
                {p.slug}
              </span>
              <span className="text-muted-foreground-dim min-w-0">
                {postDate(p, locale)}
              </span>
              <span className="text-muted-foreground-dim">{categoryLabel(p.category, locale)}</span>
            </div>
          ))}
        </div>
      );
    }

    return `ls: ${args[0]}: No such file or directory`;
  },
};

registerCommand(ls);
