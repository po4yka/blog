import { bindings, defineConfig, triggers } from "cf/config";

// Worker configuration for the build, `astro preview` and `cf deploy`. Secrets stay in the Cloudflare
// dashboard: a deploy keeps them. wrangler.toml holds only what the `wrangler d1` commands need.
export default defineConfig({
  worker: {
    name: "po4yka-blog",
    compatibilityDate: "2026-10-23",
    // Serve only on po4yka.dev: the WebAuthn rpID and the origin check expect that host.
    workersDev: false,
    previewUrls: false,
    triggers: [triggers.fetch({ pattern: "po4yka.dev/*", zone: "po4yka.dev" })],
    // Serve /blog from blog/index.html and redirect /blog/ to /blog, to match trailingSlash: "never".
    assets: { htmlHandling: "drop-trailing-slash" },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ name: "blog-db", id: "93342834-5394-4f3e-8726-e8169f038ea8" }),
    },
    // Workers Logs: keep console output and uncaught errors from /api and /admin in the dashboard.
    observability: { enabled: true, headSamplingRate: 1 },
  },
});
