# po4yka.dev

Personal site, blog, and apps portfolio for a mobile engineer. Built with Astro 7, React 19, the TypeScript 7 CLI, and Tailwind CSS 4. React islands for the public side, a full React SPA behind passkey auth for the admin, all running on Cloudflare Workers + D1.

**Stack:** Astro 7 | React 19 | TypeScript 7 CLI + TypeScript 6 API bridge | Tailwind CSS 4 | Motion | Zustand | TanStack Query | Cloudflare Workers + D1 | WebAuthn

## Architecture

Public pages are prerendered at build time. React only hydrates where interactivity is needed via `client:load` or `client:visible` directives -- the bundle stays small and the public site has no runtime server.

Content lives in two canonical forms: MDX files for blog posts, JSON for projects and experience. A build step runs `scripts/generate-all-data.ts` before every Astro build, which produces static TypeScript modules for the frontend and `db/seed.sql` for D1. Editing content means editing source files, not generated output.

The admin panel at `/admin/*` is an SSR catch-all that mounts a React Router + TanStack Query SPA. The admin is a read-only mirror of the repo content: its GET routes go through `withAdmin()` (auth, CSRF, capability scoping), and `defineCollection()` derives the read operations and list/get routes from a field-level definition. Content is edited in the repository; the deploy job reloads D1 from the generated `db/seed.sql`. Auth is passkey-first via WebAuthn, with a password fallback controlled by an env flag.

### Content pipeline

```mermaid
flowchart LR
    subgraph Sources
        MDX["MDX posts\nsrc/content/blog/"]
        JSON["JSON files\nprojects.json\nexperience.json"]
    end

    GEN["generate-all-data.ts"]

    subgraph Outputs
        TS["Static TS modules\nblogData.ts\nprojectsData.ts\nexperienceData.ts"]
        SQL["db/seed.sql"]
    end

    MDX --> GEN
    JSON --> GEN
    GEN --> TS
    GEN --> SQL
    TS -->|import at build time| ASTRO["Astro pages"]
    SQL -->|wrangler d1 execute| D1["Cloudflare D1"]
```

### Request flow

```mermaid
flowchart TB
    REQ["Request"]

    REQ -->|"/, /blog/*, /projects/*"| STATIC["Prerendered HTML\n+ React islands"]
    REQ -->|"/admin/*"| SSR["SSR catch-all"]
    REQ -->|"/api/*"| API["Astro API endpoints"]

    SSR --> SPA["React SPA\nreact-router + TanStack Query"]
    SPA -->|fetch| API

    API --> GUARD{"withAdmin()\nauth + validation"}
    GUARD -->|authenticated| D1["Cloudflare D1"]
    GUARD -->|rejected| ERR["401 / 403"]

    subgraph Auth
        PASSKEY["Passkey / WebAuthn"] -->|primary| SESSION["Session cookie\nD1 admin_sessions"]
        PASSWORD["Password"] -->|fallback| SESSION
    end

    GUARD -.->|requireAuth| SESSION
```

### CI/CD

```mermaid
flowchart LR
    PUSH["git push"] --> CI

    subgraph CI["GitHub Actions"]
        L["lint"] --> TC["typecheck"]
        TC --> T["test + coverage"]
        T --> B["build"]
        B --> E["Playwright e2e"]
        E --> LH["Lighthouse CI"]
    end

    LH -->|"main only"| DEPLOY["cf deploy\nCloudflare Workers"]
```

## Design

Swiss / International Typographic Style fused with an operator-console industrial layer -- the site reads as a well-configured developer workstation, not a startup landing page. Neutral greyscale: near-black graphite (`#0b0b0c`) dark / warm paper (`#f5f3ee`) light. No chromatic accent — emphasis is pure white/black via `--emphasis` plus weight and hairline underline. Geist Sans carries site chrome, Geist Mono is demoted to code and operator labels, and Piazzolla (variable serif with native Cyrillic) carries blog post body prose.

Custom terminal component kit: OperatorPanel, BootBlock, Cmd, OutputBlock, PanelShell, InfoTable. Data panels show real data from GitHub APIs (activity calendar, open-source repos, project releases) or from the build. The home page has none of them. See `DESIGN.md` for the full visual specification and `docs/Guidelines.md` for quality rules.

## Development

```sh
cp .env.example .env
npm install
npm run dev
```

The dev server proxies Cloudflare bindings from `cloudflare.config.ts`, with local state in `.cloudflare/state`. For the admin panel you also need a local D1 database:

```sh
npx wrangler d1 execute blog-db --local --persist-to .cloudflare/state --file=db/schema.sql
npx wrangler d1 execute blog-db --local --persist-to .cloudflare/state --file=db/seed.sql
```

### TypeScript migration

The repository uses the official side-by-side bridge while the embedded-language ecosystem adopts TypeScript 7:

- `@typescript/native` provides the TypeScript 7 `tsc` CLI for the fast native check.
- `@typescript/typescript6` is installed as `typescript` and provides the temporary TypeScript 6 API plus the `tsc6` compatibility CLI required by Astro, MDX, and `typescript-eslint`.
- `npm run typecheck` enforces parity in the order TypeScript 6, TypeScript 7, then `astro check`.

Keep the Astro editor extension on the workspace TypeScript 6 API. Do not enable the TypeScript 7 language server workspace-wide yet. The bridge can be removed only after TypeScript publishes a stable programmatic API and Astro, `@astrojs/check`, and `typescript-eslint` officially support TypeScript 7.

### Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start dev server |
| `npm run build` | Generate data + Astro build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Run the TypeScript 6, TypeScript 7, and Astro checks |
| `npm run typecheck:ts6` | Check app and build scripts with the TypeScript 6 compatibility compiler |
| `npm run typecheck:ts7` | Check app and build scripts with the TypeScript 7 native CLI |
| `npm run typecheck:astro` | Check Astro and MDX files with `astro check` |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | E2E tests (Playwright) |
| `npm run test:coverage` | Unit tests with coverage report |
| `npm run generate:all` | Regenerate all data files from sources |
| `npm run generate:blog` | Regenerate blog data only |
| `npm run validate:all` | Check source/DB sync |
| `npm run setup:passkey` | Generate passkey setup token |

### Adding content

Edit source files, then regenerate:

```sh
# Blog post: create MDX in src/content/blog/en/
npm run generate:blog

# Projects or experience: edit src/content/projects.json or experience.json
npm run generate:all
```

## Articles

| # | Title | Tags | Date |
|---|-------|------|------|
| 1 | [RAG breaks earlier than people think](/src/content/blog/en/rag-breaks-earlier-than-people-think.mdx) | RAG, LLM, Knowledge Management, Architecture | Apr 2026 |

## Testing

175 unit tests (Vitest) + 20 E2E tests (Playwright). Coverage thresholds: 70% lines/functions, 55% branches.

Tested areas: auth utilities (CSRF, rate limiting, session cookies), WebAuthn credential lifecycle, admin read routes, seed generation, blog stats aggregation, GitHub API caching/fallback, and public page rendering.

```sh
npm test                # unit tests
npm run test:coverage   # with coverage report
npm run test:e2e        # Playwright (requires dev server)
```

## Deployment

Pushes to `main` trigger CI (lint, typecheck, tests + coverage, build, Playwright e2e, Lighthouse) and then deploy via `cf deploy --prebuilt --force`, followed by `wrangler d1 execute blog-db --remote --file db/seed.sql`, which replaces the D1 content tables with the repo content. Required GitHub secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. The `ADMIN_PASSWORD` env var is set in the Cloudflare Workers dashboard.

## License

[MIT](LICENSE)
