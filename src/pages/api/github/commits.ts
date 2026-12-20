export const prerender = false;

import type { APIRoute } from "astro";
import { GITHUB_USERNAME } from "@/lib/constants";
import { cfCacheGet, cfCachePut, fetchUpstream } from "@/lib/cf-cache";

export interface CommitSummary {
  hash: string;
  msg: string;
  date: string;
  url: string;
}

const CACHE_TTL_S = 600; // 10 minutes
// Kept below the row count of the numbered sections it sits between
// (Projects: 4, Experience: 3) so the panel reads as connective tissue,
// not a fifth full section.
const MAX_COMMITS = 5;
// Commit search, not the events feed: GitHub's PushEvent payloads no longer list commits.
const UPSTREAM_URL = `https://api.github.com/search/commits?q=author:${GITHUB_USERNAME}&sort=author-date&order=desc&per_page=${MAX_COMMITS}`;

// Never reuse a cached raw search response from a token-scoped request.
const CACHE_KEY = UPSTREAM_URL + "&public-summary=1";

type GitHubCommitSearch = {
  items?: Array<{
    repository?: { private?: boolean; visibility?: string };
    sha: string;
    html_url: string;
    commit: { message: string; author: { date: string } };
  }>;
};

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "1d ago";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function extractCommits(search: GitHubCommitSearch): CommitSummary[] {
  return (search.items ?? [])
    .filter(({ repository }) => repository?.private === false &&
      (repository.visibility === undefined || repository.visibility === "public"))
    .slice(0, MAX_COMMITS)
    .map((c) => ({
      hash: c.sha.slice(0, 7),
      msg: c.commit.message.split("\n")[0]!,
      date: relativeTime(c.commit.author.date),
      url: c.html_url,
    }));
}

export const GET: APIRoute = async () => {
  const cached = await cfCacheGet(CACHE_KEY);
  if (cached) {
    const commits = await cached.json();
    return Response.json(commits, {
      headers: { "Cache-Control": `public, max-age=${CACHE_TTL_S}`, "X-Cache": "HIT" },
    });
  }

  const requestHeaders: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": `${GITHUB_USERNAME}-blog`,
  };
  // Anonymous search limits the upstream scope to public commits.

  const res = await fetchUpstream(UPSTREAM_URL, { headers: requestHeaders });

  if (!res) {
    return Response.json([], {
      headers: { "Cache-Control": "public, max-age=60", "X-Cache": "MISS" },
    });
  }

  const search = (await res.json()) as GitHubCommitSearch;

  const commits = extractCommits(search);
  await cfCachePut(
    CACHE_KEY,
    Response.json(commits, { headers: { "Cache-Control": `public, max-age=${CACHE_TTL_S}` } }),
  );

  return Response.json(commits, {
    headers: { "Cache-Control": `public, max-age=${CACHE_TTL_S}`, "X-Cache": "MISS" },
  });
};
