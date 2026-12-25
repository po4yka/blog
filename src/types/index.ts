// Canonical shared types for blog, projects, roles, and site settings.
// Used by both the public static site and the admin D1 backend.

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  /** ISO-8601 publication date (e.g. "2026-04-01"). Falls back to date when absent. */
  isoDate?: string;
  /** ISO-8601 last-modified date. Falls back to isoDate when absent. */
  isoDateModified?: string;
  /** Word count of the post body; fed into JSON-LD wordCount. */
  wordCount?: number;
  /** Blocks in reading order (`formatOutline` in src/lib/cover.ts); the generative cover draws them. */
  outline?: string;
  summary: string;
  tags: string[];
  category: string;
  content: string;
  featured?: boolean;
  readingTime?: number;
  lang?: string;
}

/** BlogPost without the body. What client islands are allowed to import. */
export type BlogPostMeta = Omit<BlogPost, "content">;

/** Subset of BlogPost used for SEO meta tags and JSON-LD. */
export interface BlogPostData {
  title: string;
  date: string;
  isoDate?: string;
  isoDateModified?: string;
  wordCount?: number;
  summary: string;
  tags: string[];
  category: string;
}

export interface ProjectLink {
  type: string;
  href: string;
}

export interface Project {
  id: string;
  name: string;
  slug?: string;
  description: string;
  longDescription?: string;
  platforms: string[];
  tags: string[];
  links: ProjectLink[];
  featured?: boolean;
  sortOrder?: number;
  previewLabel?: string;
  year?: string;
  status?: string;
}

export interface Role {
  id: string;
  period: string;
  company: string;
  title: string;
  description: string;
  /** One line for the home page; the full text is on /experience. */
  summary?: string;
  tags?: string[];
  sortOrder?: number;
  highlights?: string[];
  location?: string;
}

export interface SiteSettings {
  name: string;
  handle: string;
  role: string;
  bio: string;
  github: string;
  email: string;
  telegram: string;
  linkedin: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface GitHubRepoSummary {
  name: string;
  description: string;
  url: string;
  stars: number;
  language: string | null;
  topics: string[];
}

export interface BlogStats {
  total: number;
  en: number;
  ru: number;
  categories: number;
  tags: number;
  totalReadingMinutes: number;
  latestDate: string | null;
}

export interface TagStat {
  label: string;
  count: number;
  pct: number;
}

export interface GitHubActivitySummary {
  buckets: number[];
  dates: string[];
  truncated: boolean;
  total: number;
  latest: string | null;
}

export interface GitHubLatestRelease {
  repo: string;
  tagName: string;
  name: string | null;
  publishedAt: string;
  url: string;
}

/** Release summary for one project repository (GitHub releases API). */
export interface GitHubProjectRelease {
  repo: string;
  /** Non-draft releases, capped at 100 by the upstream page size. */
  count: number;
  hasMore: boolean;
  tagName: string;
  publishedAt: string;
  url: string;
  prerelease: boolean;
}

/** One day of shipped, user-visible commits, versioned like a mobile build. */
export interface ChangelogEntry {
  type: "feat" | "fix" | "perf";
  scope: string | null;
  subject: string;
  hash: string;
  breaking: boolean;
}

export interface ChangelogRelease {
  version: string;
  build: number;
  date: string;
  entries: ChangelogEntry[];
}
