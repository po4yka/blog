import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { setMockEnv, resetMockEnv } from "../mocks/cloudflare-workers";

// GitHub routes cache via the Cloudflare Workers Cache API (caches.default)
// and global fetch. We stub both: fetch is mocked per test, and caches.default
// is backed by an in-memory Map so the HIT path is exercised. Routes are
// re-imported fresh per test; the cache store is cleared between tests.

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

// Minimal in-memory CacheStorage standing in for caches.default. Keyed by URL.
const cacheStore = new Map<string, Response>();
const mockCache = {
  match: vi.fn(async (req: Request) => {
    const hit = cacheStore.get(req.url);
    return hit ? hit.clone() : undefined;
  }),
  put: vi.fn(async (req: Request, res: Response) => {
    cacheStore.set(req.url, res.clone());
  }),
};
vi.stubGlobal("caches", { default: mockCache });

beforeEach(() => {
  mockFetch.mockReset();
  cacheStore.clear();
  vi.resetModules();
});

describe("GET /api/github/repos", () => {
  async function getHandler() {
    const mod = await import("@/pages/api/github/repos");
    return mod.GET;
  }

  const ctx = { request: new Request("http://localhost/api/github/repos") } as import("astro").APIContext;

  it("fetches from GitHub API and returns filtered repos", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        { name: "repo1", description: "Test", html_url: "https://github.com/test/repo1", stargazers_count: 5, language: "Kotlin", topics: ["android"], fork: false, archived: false },
        { name: "forked", description: null, html_url: "https://github.com/test/forked", stargazers_count: 0, language: null, topics: [], fork: true, archived: false },
      ],
    });

    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data).toHaveLength(1);
    expect(data[0].name).toBe("repo1");
    expect(response.headers.get("X-Cache")).toBe("MISS");
  });

  it("serves cached repos on the second call without re-fetching", async () => {
    // First call: populate the Cache API entry.
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        { name: "cached-repo", description: "", html_url: "url", stargazers_count: 0, language: null, topics: [], fork: false, archived: false },
      ],
    });

    const GET = await getHandler();
    const first = await GET(ctx);
    expect(first.headers.get("X-Cache")).toBe("MISS");

    // Second call: served from cache, no upstream request.
    const response = await GET(ctx);
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Cache")).toBe("HIT");
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("returns empty array when API fails with no cache", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 502 });

    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });
});

describe("GET /api/github/calendar", () => {
  async function getHandler() {
    const mod = await import("@/pages/api/github/calendar");
    return mod.GET;
  }

  const ctx = { request: new Request("http://localhost/api/github/calendar") } as import("astro").APIContext;
  const graphql = {
    data: {
      user: {
        contributionsCollection: {
          contributionCalendar: {
            weeks: [
              { contributionDays: [{ date: "2026-04-05", contributionCount: 0 }, { date: "2026-04-06", contributionCount: 3 }] },
              { contributionDays: [{ date: "2026-04-12", contributionCount: 1 }] },
            ],
          },
        },
      },
    },
  };

  beforeEach(() => setMockEnv({ GITHUB_TOKEN: "test-token" }));
  afterEach(() => resetMockEnv());

  it("flattens the contribution calendar into dated counts", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => graphql });

    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Cache")).toBe("MISS");
    expect(await response.json()).toEqual([
      { date: "2026-04-05", count: 0 },
      { date: "2026-04-06", count: 3 },
      { date: "2026-04-12", count: 1 },
    ]);
    const [url, init] = mockFetch.mock.calls[0]!;
    expect(url).toBe("https://api.github.com/graphql");
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe("Bearer test-token");
  });

  it("serves cached calendar data on the second call without re-fetching", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => graphql });
    const GET = await getHandler();
    const first = await GET(ctx);
    expect(first.headers.get("X-Cache")).toBe("MISS");

    // Second call: served from the Cache API entry, no upstream request.
    const response = await GET(ctx);
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Cache")).toBe("HIT");
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  // Trimmed from github.com/users/<login>/contributions: cells and tooltips are linked by id.
  const profileHtml = `
    <td tabindex="0" data-ix="0" style="width: 11px" data-date="2026-04-06" id="contribution-day-component-1-0" data-level="2" role="gridcell" class="ContributionCalendar-day"></td>
    <td tabindex="0" data-ix="0" style="width: 11px" data-date="2026-04-05" id="contribution-day-component-0-0" data-level="0" role="gridcell" class="ContributionCalendar-day"></td>
    <td tabindex="0" data-ix="1" style="width: 11px" data-date="2026-04-12" id="contribution-day-component-0-1" data-level="4" role="gridcell" class="ContributionCalendar-day"></td>
    <tool-tip id="tooltip-a" for="contribution-day-component-0-0" popover="manual" data-direction="n" class="sr-only position-absolute">No contributions on April 5th.</tool-tip>
    <tool-tip id="tooltip-b" for="contribution-day-component-1-0" popover="manual" data-direction="n" class="sr-only position-absolute">1 contribution on April 6th.</tool-tip>
    <tool-tip id="tooltip-c" for="contribution-day-component-0-1" popover="manual" data-direction="n" class="sr-only position-absolute">1,234 contributions on April 12th.</tool-tip>`;
  const profileDays = [
    { date: "2026-04-05", count: 0 },
    { date: "2026-04-06", count: 1 },
    { date: "2026-04-12", count: 1234 },
  ];

  it("reads the public profile graph without a token, since GraphQL rejects anonymous requests", async () => {
    resetMockEnv();
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => profileHtml });
    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(profileDays);
    const [url, init] = mockFetch.mock.calls[0]!;
    expect(url).toBe("https://github.com/users/po4yka/contributions");
    expect(init.headers.Authorization).toBeUndefined();
  });

  it("reads the public profile graph when GraphQL fails", async () => {
    // GraphQL reports rate limits and scope errors with HTTP 200.
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ errors: [{ message: "bad credentials" }], data: null }) });
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => profileHtml });
    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(profileDays);
  });

  it("returns 503 when both sources fail, so the panel says unavailable instead of an empty year", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 502 });
    mockFetch.mockResolvedValueOnce({ ok: false, status: 502 });
    const GET = await getHandler();
    expect((await GET(ctx)).status).toBe(503);
  });

  it("returns 503 when the profile page no longer has the graph markup", async () => {
    resetMockEnv();
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => "<html>redesigned</html>" });
    const GET = await getHandler();
    expect((await GET(ctx)).status).toBe(503);
  });
});

describe("GET /api/github/actions", () => {
  async function getHandler() {
    const mod = await import("@/pages/api/github/actions");
    return mod.GET;
  }

  const ctx = { request: new Request("http://localhost/api/github/actions") } as import("astro").APIContext;

  it("maps workflow runs to ActionsSummary and computes duration for completed runs", async () => {
    const created = "2026-04-18T12:00:00Z";
    const updated = "2026-04-18T12:03:30Z"; // +210 sec
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        workflow_runs: [
          {
            name: "CI",
            status: "completed",
            conclusion: "success",
            html_url: "https://github.com/po4yka/blog/actions/runs/1",
            created_at: created,
            updated_at: updated,
            head_sha: "abcdef1234567890",
            head_branch: "main",
            run_number: 42,
          },
          {
            name: "Deploy",
            status: "in_progress",
            conclusion: null,
            html_url: "https://github.com/po4yka/blog/actions/runs/2",
            created_at: created,
            updated_at: created,
            head_sha: "1234567890abcdef",
            head_branch: "main",
            run_number: 43,
          },
        ],
      }),
    });

    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Cache")).toBe("MISS");

    const data = await response.json();
    expect(data).toHaveLength(2);
    expect(data[0].durationSec).toBe(210);
    expect(data[0].commit).toBe("abcdef1");
    expect(data[0].runNumber).toBe(42);
    expect(data[1].durationSec).toBeNull(); // in_progress → null
  });

  it("serves cache on second call within TTL", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        workflow_runs: [
          {
            name: "CI",
            status: "completed",
            conclusion: "success",
            html_url: "https://github.com/po4yka/blog/actions/runs/1",
            created_at: "2026-04-18T12:00:00Z",
            updated_at: "2026-04-18T12:01:00Z",
            head_sha: "abcdef1234567890",
            head_branch: "main",
            run_number: 1,
          },
        ],
      }),
    });

    const GET = await getHandler();
    await GET(ctx);

    // Second call uses cache — fetch must not be called again
    const response = await GET(ctx);
    expect(response.headers.get("X-Cache")).toBe("HIT");
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("returns empty array when GitHub API fails with no cache", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 502 });

    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });
});

// During a GitHub outage every visitor request went upstream again, each with GITHUB_TOKEN.
describe("GitHub upstream failures", () => {
  const ctx = { request: new Request("http://localhost/api/github/x") } as import("astro").APIContext;

  it("remembers a failed call, so the next request does not go upstream", async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 502, json: async () => ({}) });
    const { GET } = await import("@/pages/api/github/repos");

    expect(await (await GET(ctx)).json()).toEqual([]);
    expect(await (await GET(ctx)).json()).toEqual([]);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("treats a thrown fetch as a failure instead of a 500", async () => {
    mockFetch.mockRejectedValue(new TypeError("network down"));
    const { GET } = await import("@/pages/api/github/repos");

    const response = await GET(ctx);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
    await GET(ctx);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("keeps the failure apart from the success entry and lets it expire", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 503, json: async () => ({}) });
    const { GET } = await import("@/pages/api/github/repos");
    await GET(ctx);

    const keys = [...cacheStore.keys()];
    expect(keys).toHaveLength(1);
    expect(keys[0]).toContain("upstream-failed=1");
    expect(cacheStore.get(keys[0]!)?.headers.get("Cache-Control")).toBe("max-age=60");

    // Once the entry expires (the Cache API drops it), the route asks GitHub again.
    cacheStore.clear();
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => [] });
    await GET(ctx);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});

describe("project release counts", () => {
  it("marks a paginated count and gives partial results only a short cache lifetime", async () => {
    const { GET } = await import("@/pages/api/github/releases");
    mockFetch.mockImplementation(async (url: string) =>
      url.includes("/RIPDPI/")
        ? Response.json(Array.from({ length: 100 }, () => ({ draft: false, tag_name: "v1" })),
          { headers: { Link: '<https://example.com/page2>; rel="next"' } })
        : new Response(null, { status: 503 }));
    const response = await GET({} as import("astro").APIContext);
    expect((await response.json()).RIPDPI).toMatchObject({ count: 100, hasMore: true });
    expect(response.headers.get("Cache-Control")).toContain("max-age=60");
  });
});
