export const prerender = false;

import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { GITHUB_USERNAME } from "@/lib/constants";
import type { GitHubActivitySummary } from "@/types";
import { cfCacheGet, cfCachePut, fetchUpstream } from "@/lib/cf-cache";

interface GitHubEvent {
  created_at: string;
}

const CACHE_TTL_S = 900; // 15 minutes
const BUCKET_DAYS = 14;
// Latest 100 public events; the hero sparkline buckets them by day.
const UPSTREAM_URL = `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=100`;

function buildBuckets(events: GitHubEvent[]): GitHubActivitySummary {
  const day = 86_400_000;
  const now = Date.now();
  const today = Math.floor(now / day);
  const buckets = Array<number>(BUCKET_DAYS).fill(0);
  const dates = buckets.map((_, i) =>
    new Date((today - BUCKET_DAYS + 1 + i) * day).toISOString().slice(0, 10));
  let total = 0;
  let latest: string | null = null;
  let oldest = BUCKET_DAYS - 1;
  for (const event of events) {
    const ts = Date.parse(event.created_at);
    const index = BUCKET_DAYS - 1 - (today - Math.floor(ts / day));
    if (ts <= now && index >= 0) {
      buckets[index]!++;
      oldest = Math.min(index, oldest);
      total++;
      if (!latest || ts > Date.parse(latest)) latest = event.created_at;
    }
  }
  // On a full page even the first observed day may only be partially covered.
  const truncated = events.length === 100 && total === events.length;
  const start = truncated ? oldest : 0;
  return { buckets: buckets.slice(start), dates: dates.slice(start), truncated, total, latest };
}

export const GET: APIRoute = async () => {
  const cached = await cfCacheGet(UPSTREAM_URL);
  if (cached) {
    const events = (await cached.json()) as GitHubEvent[];
    const summary = buildBuckets(events);
    return Response.json(summary, {
      headers: { "Cache-Control": `public, max-age=${CACHE_TTL_S}`, "X-Cache": "HIT" },
    });
  }

  const requestHeaders: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": `${GITHUB_USERNAME}-blog`,
  };
  if (env.GITHUB_TOKEN) requestHeaders["Authorization"] = `Bearer ${env.GITHUB_TOKEN}`;

  const res = await fetchUpstream(UPSTREAM_URL, { headers: requestHeaders });

  if (!res) {
    return Response.json(null, {
      headers: { "Cache-Control": "public, max-age=60", "X-Cache": "MISS" },
    });
  }

  const events = (await res.json()) as GitHubEvent[];

  await cfCachePut(
    UPSTREAM_URL,
    Response.json(events, { headers: { "Cache-Control": `public, max-age=${CACHE_TTL_S}` } }),
  );

  const summary = buildBuckets(events);
  return Response.json(summary, {
    headers: { "Cache-Control": `public, max-age=${CACHE_TTL_S}`, "X-Cache": "MISS" },
  });
};
