import type { GitHubLatestRelease } from "@/types";
import { fetchUpstream } from "./cf-cache.ts";
import { GITHUB_USERNAME } from "./constants.ts";

const SAMPLE_SIZE = 3;
const REPOS_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=${SAMPLE_SIZE}`;

interface GitHubRelease {
  tag_name: string;
  name: string | null;
  published_at: string;
  html_url: string;
}

export interface ReleaseSnapshot {
  fetchedAt: number;
  release: GitHubLatestRelease | null;
}

// The build and the Worker sample the same three public repositories.
export async function fetchLatestRelease(token?: string) {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": `${GITHUB_USERNAME}-blog`,
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  // Bound the whole refresh, including the three parallel lookups.
  const request = { headers, signal: AbortSignal.timeout(10_000) };
  const response = await fetchUpstream(REPOS_URL, request);
  if (!response) throw new Error("Repository lookup failed");
  const repos = await response.json() as { name: string; private: boolean }[];
  const results = await Promise.allSettled(
    repos.slice(0, SAMPLE_SIZE).map(async (repo): Promise<GitHubLatestRelease | null> => {
      if (repo.private !== false) throw new Error("Expected a public repository");
      const url = `https://api.github.com/repos/${GITHUB_USERNAME}/${repo.name}/releases/latest`;
      const res = await fetchUpstream(url, request, url, true);
      if (!res) throw new Error("Release lookup failed");
      if (res.status === 404) {
        await res.body?.cancel();
        return null;
      }
      const release = await res.json() as GitHubRelease;
      if (!release.tag_name || !release.html_url || !Number.isFinite(Date.parse(release.published_at))) {
        throw new Error("Invalid release");
      }
      return {
        repo: repo.name,
        tagName: release.tag_name,
        name: release.name,
        publishedAt: release.published_at,
        url: release.html_url,
      };
    }),
  );

  let release: GitHubLatestRelease | null = null;
  let partial = false;
  for (const result of results) {
    if (result.status === "rejected") {
      partial = true;
    } else if (result.value && (!release || Date.parse(result.value.publishedAt) > Date.parse(release.publishedAt))) {
      release = result.value;
    }
  }
  return { release, partial };
}
