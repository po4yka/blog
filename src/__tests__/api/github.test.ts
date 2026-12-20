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

describe("GET /api/github/events", () => {
  async function getHandler() {
    const mod = await import("@/pages/api/github/events");
    return mod.GET;
  }

  const ctx = { request: new Request("http://localhost/api/github/events") } as import("astro").APIContext;

  it("uses UTC midnights and does not fill unknown days on a full page", async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-05-01T00:05:00Z"));
      const events = Array.from({ length: 100 }, (_, i) => ({
        created_at: i ? "2026-04-30T23:59:00Z" : "2026-05-01T00:01:00Z",
      }));
      mockFetch.mockResolvedValueOnce(Response.json(events));
      const GET = await getHandler();
      expect(await (await GET(ctx)).json()).toMatchObject({
        truncated: true, dates: ["2026-04-30", "2026-05-01"], buckets: [99, 1], total: 100,
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it("aggregates events into 14-day buckets", async () => {
    const now = new Date();
    const events = [
      { created_at: now.toISOString() },
      { created_at: now.toISOString() },
      { created_at: new Date(now.getTime() - 2 * 86400000).toISOString() }, // 2 days ago
    ];

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => events,
    });

    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.total).toBe(3);
    expect(data.buckets).toHaveLength(14);
    expect(data.latest).toBe(events[0]!.created_at);
  });

  it("handles empty event list", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    });

    const GET = await getHandler();
    const response = await GET(ctx);
    const data = await response.json();
    expect(data.total).toBe(0);
    expect(data.latest).toBeNull();
  });
});

describe("GET /api/github/latest-release", () => {
  async function getHandler() {
    const mod = await import("@/pages/api/github/latest-release");
    return mod.GET;
  }

  const ctx = { request: new Request("http://localhost/api/github/latest-release") } as import("astro").APIContext;

  const release = {
    repo: "my-app",
    tagName: "v1.0.0",
    name: "Stable",
    publishedAt: "2025-01-15T00:00:00Z",
    url: "https://github.com/po4yka/my-app/releases/tag/v1.0.0",
  };
  const githubRelease = {
    tag_name: release.tagName, name: release.name, published_at: release.publishedAt, html_url: release.url,
  };

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("uses a recent build snapshot on a cold edge without spending GitHub requests", async () => {
    vi.stubEnv("PUBLIC_RELEASE_SNAPSHOT", JSON.stringify({ fetchedAt: Date.now(), release }));
    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Cache")).toBe("BUILD");
    expect(await response.json()).toEqual(release);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("uses the build on a cold edge during a 403 but never resets its age", async () => {
    vi.useFakeTimers();
    vi.stubEnv("PUBLIC_RELEASE_SNAPSHOT", JSON.stringify({ fetchedAt: Date.now(), release }));
    vi.advanceTimersByTime(30 * 60_000);
    mockFetch.mockImplementation(async () => new Response(null, { status: 403 }));
    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.headers.get("X-Cache")).toBe("STALE");
    expect(await response.json()).toEqual(release);
    expect(mockFetch).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(24 * 60 * 60_000);
    cacheStore.clear();
    expect((await GET(ctx)).status).toBe(503);
  });

  it("does not request or publish releases for repositories without public visibility", async () => {
    mockFetch.mockResolvedValueOnce(Response.json([{ name: "private", private: true }, { name: "unknown" }]))
      .mockResolvedValue(Response.json(githubRelease));
    const GET = await getHandler();
    expect((await GET(ctx)).status).toBe(503);
    expect(mockFetch).toHaveBeenCalledOnce();
    expect(cacheStore.size).toBe(0);
  });

  it("keeps the last complete result through a GitHub 403 and refreshes after the failure expires", async () => {
    vi.useFakeTimers();
    const GET = await getHandler();
    const repos = [{ name: release.repo, private: false }];
    mockFetch.mockResolvedValueOnce(Response.json(repos))
      .mockResolvedValueOnce(Response.json(githubRelease))
      .mockResolvedValueOnce(new Response(null, { status: 403 }));
    expect(await (await GET(ctx)).json()).toEqual(release);
    vi.advanceTimersByTime(31 * 60_000);
    const stale = await GET(ctx);
    expect(stale.status).toBe(200);
    expect(stale.headers.get("X-Cache")).toBe("STALE");
    expect(stale.headers.get("Cache-Control")).toBe("no-store");
    expect(await stale.json()).toEqual(release);
    expect(await (await GET(ctx)).json()).toEqual(release);
    expect(mockFetch).toHaveBeenCalledTimes(3);

    for (const key of cacheStore.keys()) if (key.includes("upstream-failed")) cacheStore.delete(key);
    vi.advanceTimersByTime(61_000);
    mockFetch.mockResolvedValueOnce(Response.json(repos))
      .mockResolvedValueOnce(new Response(null, { status: 404 }));
    const recovered = await GET(ctx);
    expect(recovered.status).toBe(200);
    expect(await recovered.json()).toBeNull();
    expect((await GET(ctx)).headers.get("X-Cache")).toBe("HIT");
    expect(mockFetch).toHaveBeenCalledTimes(5);
  });

  it("does not discard a published release when another repository returns 403", async () => {
    const repos = ["one", release.repo, "three"].map(name => ({ name, private: false }));
    mockFetch.mockResolvedValueOnce(Response.json(repos))
      .mockResolvedValueOnce(new Response(null, { status: 403 }))
      .mockResolvedValueOnce(Response.json(githubRelease))
      .mockResolvedValueOnce(new Response(null, { status: 404 }));
    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(release);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect([...cacheStore.keys()].every(key => key.includes("upstream-failed"))).toBe(true);
  });

  it("does not extend an expired snapshot or invent an empty result during an outage", async () => {
    vi.stubEnv("PUBLIC_RELEASE_SNAPSHOT", JSON.stringify({ fetchedAt: Date.now() - 86_401_000, release }));
    mockFetch.mockResolvedValueOnce(new Response(null, { status: 403 }));
    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.status).toBe(503);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toBeNull();
  });

  it("returns first repo with a release", async () => {
    // First fetch: list repos
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [{ name: "my-app", private: false }, { name: "my-lib", private: false }],
    });
    // Second fetch: first repo has no release (404)
    mockFetch.mockResolvedValueOnce({ ok: false, status: 404 });
    // Third fetch: second repo has a release
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        tag_name: "v1.0.0",
        name: "First Release",
        published_at: "2025-01-15T00:00:00Z",
        html_url: "https://github.com/test/my-lib/releases/v1.0.0",
      }),
    });

    const GET = await getHandler();
    const response = await GET(ctx);
    const data = await response.json();

    expect(data.repo).toBe("my-lib");
    expect(data.tagName).toBe("v1.0.0");
  });

  it("returns newest published release when multiple release fetches succeed", async () => {
    mockFetch.mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);

      if (url.includes("/users/")) {
        return Promise.resolve({
          ok: true,
          json: async () => [{ name: "my-app", private: false }, { name: "my-lib", private: false }],
        });
      }

      if (url.includes("/my-app/releases/latest")) {
        return new Promise((resolve) => {
          setTimeout(() => {
            resolve({
              ok: true,
              status: 200,
              json: async () => ({
                tag_name: "v1.0.0",
                name: "Older Release",
                published_at: "2025-01-15T00:00:00Z",
                html_url: "https://github.com/test/my-app/releases/v1.0.0",
              }),
            });
          }, 20);
        });
      }

      if (url.includes("/my-lib/releases/latest")) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            tag_name: "v2.0.0",
            name: "Newer Release",
            published_at: "2025-02-15T00:00:00Z",
            html_url: "https://github.com/test/my-lib/releases/v2.0.0",
          }),
        });
      }

      throw new Error(`Unexpected fetch: ${url}`);
    });

    const GET = await getHandler();
    const response = await GET(ctx);
    const data = await response.json();

    expect(data.repo).toBe("my-lib");
    expect(data.tagName).toBe("v2.0.0");
    expect(mockFetch).toHaveBeenCalledTimes(3);
  });

  it("does not report an outage as an empty release history", async () => {
    const GET = await getHandler();
    mockFetch.mockResolvedValueOnce(Response.json([{ name: "one", private: false }, { name: "two", private: false }]))
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }));
    expect((await GET(ctx)).status).toBe(503);
    expect([...cacheStore.keys()].every((key) => key.includes("upstream-failed"))).toBe(true);
  });

  it("returns null when no repos have releases", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [{ name: "no-release", private: false }],
    });
    mockFetch.mockResolvedValueOnce({ ok: false, status: 404 });

    const GET = await getHandler();
    const response = await GET(ctx);
    const data = await response.json();
    expect(data).toBeNull();
  });
});

describe("GET /api/github/commits", () => {
  async function getHandler() {
    const mod = await import("@/pages/api/github/commits");
    return mod.GET;
  }

  const ctx = { request: new Request("http://localhost/api/github/commits") } as import("astro").APIContext;

  // Shape of GET /search/commits as returned by GitHub (fields the route reads).
  function searchItem(sha: string, message: string, date: string, repo = "po4yka/blog") {
    return { repository: { private: false }, sha, html_url: `https://github.com/${repo}/commit/${sha}`, commit: { message, author: { date } } };
  }

  it("publishes and caches only explicitly public summaries without credentials", async () => {
    setMockEnv({ GITHUB_TOKEN: "test-token" });
    const hit = searchItem("abc1234567", "subject\n\nbody", new Date().toISOString());
    mockFetch.mockResolvedValueOnce(Response.json({ items: [
      { ...hit, repository: { private: true } },
      { ...hit, repository: { private: false, visibility: "internal" } },
      { ...hit, repository: undefined }, hit,
    ] }));
    const GET = await getHandler();
    const first = await (await GET(ctx)).json();
    expect(first).toEqual([{ hash: "abc1234", msg: "subject", date: "just now", url: hit.html_url }]);
    expect(mockFetch.mock.calls[0]![1].headers).not.toHaveProperty("Authorization");
    expect(await [...cacheStore.values()][0]!.clone().json()).toEqual(first);
    expect(await (await GET(ctx)).json()).toEqual(first);
    expect(mockFetch).toHaveBeenCalledOnce();
    resetMockEnv();
  });

  it("maps commit search results to short hash, first line, relative date and URL", async () => {
    const now = Date.now();
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        total_count: 2,
        items: [
          searchItem("abcdef1234567890", "feat: add thing\n\nbody", new Date(now - 3 * 3600000).toISOString()),
          searchItem("deadbeefdeadbeef", "chore: cleanup", new Date(now - 2 * 86400000).toISOString(), "po4yka/other"),
        ],
      }),
    });

    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Cache")).toBe("MISS");
    expect(String(mockFetch.mock.calls[0]![0])).toBe(
      "https://api.github.com/search/commits?q=author:po4yka&sort=author-date&order=desc&per_page=5",
    );

    const data = await response.json();
    expect(data).toEqual([
      { hash: "abcdef1", msg: "feat: add thing", date: "3h ago", url: "https://github.com/po4yka/blog/commit/abcdef1234567890" },
      { hash: "deadbee", msg: "chore: cleanup", date: "2d ago", url: "https://github.com/po4yka/other/commit/deadbeefdeadbeef" },
    ]);
  });

  it("caps output at MAX_COMMITS (5)", async () => {
    const now = new Date().toISOString();
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        items: Array.from({ length: 20 }, (_, i) => searchItem(`${i}`.padStart(40, "0"), `commit ${i}`, now)),
      }),
    });

    const GET = await getHandler();
    const response = await GET(ctx);
    const data = await response.json();
    expect(data).toHaveLength(5);
  });

  it("serves the cached search response on the second call without re-fetching", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ items: [searchItem("abcdef1234567890", "fix: tweak", new Date().toISOString())] }),
    });

    const GET = await getHandler();
    await GET(ctx);
    const second = await GET(ctx);
    expect(second.headers.get("X-Cache")).toBe("HIT");
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect((await second.json())[0].hash).toBe("abcdef1");
  });

  it("returns empty array when GitHub API fails with no cache", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 502 });

    const GET = await getHandler();
    const response = await GET(ctx);
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Cache")).toBe("MISS");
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
    const { GET } = await import("@/pages/api/github/commits");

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

  it("remembers failed per-repo release calls in /api/github/latest-release", async () => {
    mockFetch.mockImplementation(async (url: string) =>
      url.includes("/releases/latest")
        ? { ok: false, status: 403, json: async () => ({}), body: null }
        : { ok: true, json: async () => [{ name: "a", private: false, fork: false, archived: false }], body: null },
    );
    const { GET } = await import("@/pages/api/github/latest-release");
    await GET(ctx);
    const releaseCalls = () => mockFetch.mock.calls.filter(([u]) => String(u).includes("/releases/latest")).length;
    expect(releaseCalls()).toBeGreaterThan(0);
    const first = releaseCalls();

    // The failed aggregate must not be cached as an empty release history.
    for (const key of [...cacheStore.keys()]) if (!key.includes("upstream-failed")) cacheStore.delete(key);
    await GET(ctx);
    expect(releaseCalls()).toBe(first);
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
