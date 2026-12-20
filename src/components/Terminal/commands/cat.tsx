import { postDate, categoryLabel } from "@/lib/blog/format";
import { t } from "@/lib/i18n";
import { registerCommand } from "@/lib/commands";
import { projects } from "@/data/projectsData";
import { blogPostsMeta as blogPosts } from "@/data/blogMeta";
import { postsInLocale } from "@/lib/blog/paths";
import { Em, Tag } from "../ui";
import type { Command } from "@/lib/commands";

const allSlugs: string[] = [
  "README.md",
  ...projects.map((p) => p.slug).filter((s): s is string => s != null),
  ...new Set(blogPosts.map((p) => p.slug)),
];

function renderRow(label: string, children: React.ReactNode) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-0.5 min-w-0 wrap-anywhere">
      <span className="text-muted-foreground-dim min-w-0">
        {label}
      </span>
      <span className="text-foreground/70">{children}</span>
    </div>
  );
}

const cat: Command = {
  name: "cat",
  description: "View file or entry details",
  completions: (partial) => allSlugs.filter((s) => s.startsWith(partial)),
  execute: (args, ctx) => {
    const locale = ctx.getLocale() === "ru" ? "ru" : "en";
    const target = args[0];

    if (!target) {
      return "cat: missing operand";
    }

    if (target === "README.md") {
      return t(locale, "hero.intro");
    }

    const project = projects.find((p) => p.slug === target);
    if (project) {
      const copy = locale === "ru" ? project.ru : project;
      return (
        <div className="space-y-0.5">
          {renderRow("name", <Em>{project.name}</Em>)}
          {renderRow("desc", copy.description)}
          {renderRow("platforms", project.platforms.join(", "))}
          {renderRow("year", project.year)}
          {renderRow("status", copy.status)}
          {renderRow(
            "tags",
            <span className="flex gap-1.5 flex-wrap">
              {project.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </span>
          )}
          {project.links.length > 0 && (
            renderRow(
              "links",
              <>
                {project.links.map((l, i) => (
                  <span key={l.type}>
                    {i > 0 && <span className="text-muted-foreground/20"> | </span>}
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground/80 hover:text-foreground hover:underline underline-offset-2 transition-colors"
                    >
                      {l.type}
                    </a>
                  </span>
                ))}
              </>
            )
          )}
        </div>
      );
    }

    const post = postsInLocale(blogPosts, ctx.getLocale()).find((p) => p.slug === target);
    if (post) {
      return (
        <div className="space-y-0.5">
          {renderRow("title", <Em>{post.title}</Em>)}
          {renderRow("date", postDate(post, locale))}
          {renderRow("category", categoryLabel(post.category, locale))}
          {renderRow("summary", post.summary)}
          {renderRow(
            "tags",
            <span className="flex gap-1.5 flex-wrap">
              {post.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </span>
          )}
        </div>
      );
    }

    return `cat: ${target}: No such file or directory`;
  },
};

registerCommand(cat);
