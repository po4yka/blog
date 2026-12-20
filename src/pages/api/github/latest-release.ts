export const prerender = false;

import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { cfCacheGet, cfCachePut } from "@/lib/cf-cache";
import { GITHUB_USERNAME } from "@/lib/constants";
import { fetchLatestRelease, type ReleaseSnapshot } from "@/lib/github-latest-release";

const FRESH_SECONDS = 30 * 60;
const RETAIN_SECONDS = 24 * 60 * 60;
const CACHE_KEY = `https://api.github.com/users/${GITHUB_USERNAME}/repos:latest-release-v3`;

// A cold edge can start with the public data that CI fetched before deployment.
function buildSnapshot(): ReleaseSnapshot | undefined {
  const value = import.meta.env.PUBLIC_RELEASE_SNAPSHOT;
  if (value) return JSON.parse(value) as ReleaseSnapshot;
}

export const GET: APIRoute = async () => {
  const cached = await cfCacheGet(CACHE_KEY);
  const edge = await cached?.json() as ReleaseSnapshot | undefined;
  const build = buildSnapshot();
  const snapshot = edge && (!build || edge.fetchedAt >= build.fetchedAt) ? edge : build;
  const age = snapshot ? Math.floor((Date.now() - snapshot.fetchedAt) / 1000) : Infinity;
  if (snapshot && age < FRESH_SECONDS) {
    return Response.json(snapshot.release, {
      headers: { "Cache-Control": `public, max-age=${FRESH_SECONDS - age}`, "X-Cache": snapshot === edge ? "HIT" : "BUILD" },
    });
  }

  const result = await fetchLatestRelease(env.GITHUB_TOKEN).catch(() => null);
  if (!result || result.partial) {
    // Never replace a complete snapshot with a partial result or extend its lifetime.
    if (result?.release) {
      return Response.json(result.release, { headers: { "Cache-Control": "no-store", "X-Cache": "PARTIAL" } });
    }
    if (snapshot && age < RETAIN_SECONDS) {
      return Response.json(snapshot.release, { headers: { "Cache-Control": "no-store", "X-Cache": "STALE" } });
    }
    return Response.json(null, { status: 503, headers: { "Cache-Control": "no-store", "X-Cache": "MISS" } });
  }

  await cfCachePut(CACHE_KEY, Response.json({ fetchedAt: Date.now(), release: result.release }, {
    headers: { "Cache-Control": `public, max-age=${RETAIN_SECONDS}` },
  }));
  return Response.json(result.release, {
    headers: { "Cache-Control": `public, max-age=${FRESH_SECONDS}`, "X-Cache": "MISS" },
  });
};
