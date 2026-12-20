import { registerCommand } from "@/lib/commands";
import { projects } from "@/data/projectsData";
import { blogPostsMeta as blogPosts } from "@/data/blogMeta";
import { blogIndexPath, postPath } from "@/lib/blog/paths";
import type { Command } from "@/lib/commands";

const pages: Record<string, string> = {
  home: "/",
  projects: "/projects",
  experience: "/experience",
  blog: "/blog",
  settings: "/settings",
};

const allTargets: string[] = [
  ...Object.keys(pages),
  ...projects.flatMap(({ slug }) => slug ? [`projects/${slug}`, ...(Object.hasOwn(pages, slug) ? [] : [slug])] : []),
  ...new Set(blogPosts.map((p) => p.slug)),
];

const open: Command = {
  name: "open",
  description: "Navigate to a page or entry",
  completions: (partial) => allTargets.filter((t) => t.startsWith(partial)),
  execute: (args, ctx) => {
    const target = args[0];

    if (!target) {
      return "open: missing operand. Try: open blog, open ratatoskr";
    }

    if (Object.hasOwn(pages, target)) {
      const page = target === "blog" ? blogIndexPath(window.location.pathname, ctx.getLocale()) : pages[target]!;
      ctx.navigate(page);
      return `Navigating to ${page}...`;
    }

    const path = postPath(blogPosts, target, ctx.getLocale());
    if (path) {
      ctx.navigate(path);
      const lang = path.startsWith("/blog/ru/") ? "ru" : "en";
      const post = blogPosts.find((p) => p.slug === target && (p.lang ?? "en") === lang);
      return `Opening post: ${post?.title ?? target}...`;
    }

    const project = projects.find((p) => p.slug === target.replace(/^projects\//, ""));
    if (project) {
      ctx.navigate(`/projects#${project.slug}`);
      return `Opening ${project.name}...`;
    }

    return `open: ${target}: not found. Try: open blog, open ratatoskr`;
  },
};

registerCommand(open);
