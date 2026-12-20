// First-party proxy for the Umami tracker script.
// Serving under po4yka.dev/m.js bypasses ad-blocker lists that match the
// analytics.po4yka.dev hostname or the /script.js path.
// The body is rewritten so the runtime collect endpoint becomes /api/m
// instead of /api/send (another common ad-blocker path signature).

export const prerender = false;

import type { APIRoute } from "astro";
import { UMAMI_ORIGIN } from "@/lib/constants";

const UPSTREAM = `${UMAMI_ORIGIN}/script.js`;

// Even an async script delays the load event. Bound both the connection and
// the body read so a slow analytics server cannot hold up the page.
const TRACKER_TIMEOUT_MS = 3000;

function unavailable() {
  // With nosniff, an empty script still needs a JavaScript content type.
  return new Response(null, {
    status: 204,
    headers: { "Content-Type": "text/javascript; charset=UTF-8", "Cache-Control": "no-store" },
  });
}

export const GET: APIRoute = async () => {
  let body: string;
  try {
    const upstream = await fetch(UPSTREAM, {
      cf: { cacheTtl: 3600 },
      signal: AbortSignal.timeout(TRACKER_TIMEOUT_MS),
    } as RequestInit);
    if (!upstream.ok) return unavailable();
    body = (await upstream.text()).replace("/api/send", "/api/m");
  } catch (error) {
    if (error instanceof TypeError || (error instanceof DOMException && ["TimeoutError", "AbortError"].includes(error.name))) {
      return unavailable();
    }
    throw error;
  }

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/javascript; charset=UTF-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      "Access-Control-Allow-Origin": "*",
    },
  });
};
