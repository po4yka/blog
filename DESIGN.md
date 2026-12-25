# Design System — po4yka.dev

## 1. Visual Theme & Atmosphere

The site is a **Swiss / International Typographic Style surface fused with an operator-console industrial layer** — a well-configured developer workstation, not a startup landing page. The terminal metaphor is kept: `$` prompts, boot blocks, tree branches, IBM 3270 field codes, numbered section labels. What is stripped is the macOS window theatre: no traffic lights, no drop shadows on flat panels, no chromatic accent color.

The palette is neutral greyscale. Dark mode defaults to a near-black graphite canvas (`#0b0b0c`) with eggshell text (`#e9e8e4`). Light mode is warm paper (`#f5f3ee`) with ink (`#101012`). Emphasis is pure white on dark, pure black on light — weight and rule weight do the work that color used to do.

Typography leads with **Geist Sans** for headings, navigation, UI labels, and site chrome. **Geist Mono** is demoted to code, terminal output, and metadata strips. **Piazzolla** — a variable high-contrast serif with native Cyrillic — carries long-form blog prose. The split is deliberate: technical chrome stays geometric and cold-eyed, while reading surfaces pick up editorial warmth.

**Key characteristics:**
- Near-black graphite canvas (`#0b0b0c` dark) / warm paper (`#f5f3ee` light)
- No chromatic accent. Emphasis = `--emphasis` (pure white dark / pure black light) + weight + underline
- Geist Sans as the primary type voice; Geist Mono for code and operator labels only; **Piazzolla** (variable serif) exclusively for `.prose-blog` long-form reading and `.display-serif` blog titles
- Flat operator panels: `1px solid var(--border)`, `2px border-radius`, no shadow, no window chrome
- Numbered section system: every section except the hero opens with `SectionHeader` — `02 / ABOUT`, `03 / CONTACT`, `04 / PROJECTS`, `05 / EXPERIENCE`, `06 / WRITING` (blog preview), `07 / WRITING` (blog index), `08 / CHANGELOG` and `08 / ARCHITECTURE` (both on `/changelog`), `09 / SETTINGS`, `10 / PRIVACY`, `!! / NOT FOUND`. The hero has a plain `01 / IDENTITY` label above the name and a `whois` OperatorPanel also numbered `01`
- Hairline rules as structural dividers — `var(--rule)` token
- 12-column grid with faint column guides and registration marks on wide screens (see "Grid guides and registration marks" in section 5)
- Restrained motion that carries state: fade-in on mount, rules and frames that draw on, opacity shift on hover (rule A1, section 9)
- Terminal output shows real data or a real captured run of a real tool (`adb`, `gradle`, `xcode`, `fastlane`, `git`, `ktlint`). Agents never invent output or narrate a page load

---

## 2. Color Palette & Roles

### Dark Theme (default — graphite + eggshell)

| Token | Value | Role |
|-------|-------|------|
| `--background` | `#0b0b0c` | Page canvas |
| `--foreground` | `#e9e8e4` | Primary text — eggshell, ~14.6:1 on bg |
| `--card` | `#141416` | Section panels, operator blocks |
| `--secondary` | `#18181b` | Nested containers |
| `--muted` | `#1e1e22` | Subtle fills, hover state backgrounds |
| `--muted-foreground` | `#a6a6ac` | Secondary labels — 7.8:1 on bg |
| `--muted-foreground-dim` | `#8a8a90` | Tertiary labels — 6.5:1 on bg, 4.8:1 on card |
| `--border` | `rgba(233,232,228,0.10)` | Panel edges, hairline separators |
| `--rule` | `rgba(233,232,228,0.14)` | Section divider rules |
| `--emphasis` | `#ffffff` | Full-luminance emphasis, focus rings |
| `--code-bg` | `#16161a` | Code block backgrounds |
| `--destructive` | `#e8634b` | Destructive actions + invalid-form flash only |
| `--panel-bg` | `rgba(20,20,22,0.65)` | Translucent panel background (sidebar widgets) |
| `--nav-glass` | `rgba(11,11,12,0.85)` | Sticky nav backdrop after the page scrolls (with blur, rule A7) |
| `--nav-glass-subtle` | `rgba(11,11,12,0.55)` | Sticky nav backdrop at the top of the page (no blur) |
| `--overlay-shadow` | `0 16px 48px rgba(0,0,0,0.5)` | Floating overlays only (dialogs, dropdowns) |
| `--field-opacity` | `0.20` | Hero field ink over `--background`; keeps `--muted-foreground` and brighter text at 4.5:1 or more (see "Hero Field") |
| `--popover` | `#141416` | Dialog and popover surface |
| `--ring` | `rgba(255,255,255,0.28)` | Focus ring |
| `--mobile-menu-bg` | `rgba(11,11,12,0.96)` | Mobile menu overlay fill |
| `--selection-bg` | `rgba(233,232,228,0.20)` | Text selection |

### Light Theme (warm paper + ink)

| Token | Value | Role |
|-------|-------|------|
| `--background` | `#f5f3ee` | Warm paper canvas |
| `--foreground` | `#101012` | Primary text — ink |
| `--card` | `#fefefc` | Section panels |
| `--secondary` | `#ebe8e2` | Nested containers |
| `--muted` | `#dedcd5` | Subtle fills |
| `--muted-foreground` | `#4a4a50` | Secondary labels — 8.5:1 on bg |
| `--muted-foreground-dim` | `#5e5e64` | Tertiary labels — 6.0:1 on bg, 4.8:1 on `--muted` |
| `--border` | `rgba(16,16,18,0.16)` | Panel edges — stronger than dark: warm paper swallows low-alpha ink |
| `--rule` | `rgba(16,16,18,0.20)` | Section divider rules |
| `--emphasis` | `#000000` | Full-luminance emphasis, focus rings |
| `--code-bg` | `#eeebe4` | Code block backgrounds |
| `--destructive` | `#b83a28` | Destructive actions + invalid-form flash only |
| `--panel-bg` | `rgba(255,255,255,0.70)` | Translucent panel background |
| `--nav-glass` | `rgba(245,243,238,0.85)` | Sticky nav backdrop after the page scrolls (with blur, rule A7) |
| `--nav-glass-subtle` | `rgba(245,243,238,0.55)` | Sticky nav backdrop at the top of the page (no blur) |
| `--overlay-shadow` | `0 12px 32px rgba(16,16,18,0.18)` | Floating overlays only (dialogs, dropdowns) |
| `--field-opacity` | `0.20` | Hero field ink over `--background`; keeps `--muted-foreground` and brighter text at 4.5:1 or more (see "Hero Field") |
| `--popover` | `#fefefc` | Dialog and popover surface |
| `--ring` | `rgba(0,0,0,0.32)` | Focus ring |
| `--mobile-menu-bg` | `rgba(245,243,238,0.96)` | Mobile menu overlay fill |
| `--selection-bg` | `rgba(16,16,18,0.20)` | Text selection |

### Emphasis Rule

There is no chromatic accent. The only "accent" is `--emphasis` — pure white on dark, pure black on light. Acceptable uses:
- Active navigation link (weight 500 + 1px underline rule)
- Inline text link underline on hover
- Key heading or identity display moment
- Focus ring: `outline: 2px solid var(--emphasis); outline-offset: 3px`

`--destructive` is the only non-neutral color token and is reserved strictly for destructive UI actions (delete, irreversible operations). Do not use it as decoration.

---

## 3. Typography Rules

### Font Families

Primary families (the full stacks add fallbacks):

```css
--font-sans:  "Geist Variable", "Geist", system-ui, sans-serif;
--font-mono:  "Geist Mono Variable", "Geist Mono", "Fira Code", ui-monospace, monospace;
--font-pixel: "Geist Pixel", "Geist Mono Variable", ui-monospace, monospace;
--font-serif: "Piazzolla Variable", "Piazzolla", "Piazzolla Fallback", Georgia, "Iowan Old Style", "Charter", "Times New Roman", serif;
```

The full stacks are defined once, in the `@theme static` block of `src/styles/tailwind.css`; that block is the only source of the variables and the `font-*` utilities.

- **`--font-sans`** — headings (including inside blog prose), navigation, labels, button text, UI copy, site chrome
- **`--font-mono`** — code blocks, terminal output (`Cmd`, `BootBlock`, `InfoTable`), `.label-meta` metadata strips. Code blocks are syntax-highlighted in monochrome only (`src/lib/shiki-mono.ts`): keywords at `--emphasis` weight 500, identifiers at `--foreground`, strings at `--muted-foreground`, comments at `--muted-foreground-dim` italic. Never introduce a chromatic Shiki theme
  - Exception: the single-line role subtitle directly beneath the hero name (`display-name`) may use `--font-mono` (`text-mono-lg`). It's load-bearing terminal voice — not body copy — and rendering it in sans dilutes the identity. Cap at one line. No other prose surface uses mono.
- **`--font-pixel`** — rule A10: decorative counters only, never body text or labels. There is no cap on the number of uses per page
- **`--font-serif`** — blog post body prose only (`.prose-blog` block-level text). Variable wght 100–900. Latin + Latin-Ext + Cyrillic + Cyrillic-Ext subsets self-hosted in `public/fonts/piazzolla-*.woff2`. Never ship on non-post surfaces.

Fira Code is an optional fallback in the mono stack for code blocks where programming ligatures help. Do not ship it unless ligatures are intentionally enabled.

### Type Scale

| Class | Size | Weight | Tracking | Use |
|-------|------|--------|----------|-----|
| `display-name` | `--step-6`, `clamp(3rem, 24.5cqi, 7.5rem)` below 1024px; `clamp(3rem, 14.4cqi, 10.5rem)` from 1024px (48 to 120px and 48 to 168px at the 16px root) | 300 and 650 | -0.035em | Hero name only: two lines below 1024px, one line across the 12 columns from 1024px, rule A9 |
| `display-1` | clamp(40px–64px) | 500 | -0.028em | Page-level identity |
| `display-2` | clamp(28px–40px) | 500 | -0.020em | Major section heads; with `.display-serif` (Piazzolla, wt 560, clamp 30–44px) for blog post titles and blog-index titles; `.display-serif-row` sets the same face at `--step-3` (28–36px) for the post titles in the home `06 / WRITING` rows |
| `h1` | clamp(28px–36px) | 500 | -0.015em | Page headings |
| `h2` | 20px | 500 | -0.010em | Section headings |
| `h3` | 17px | 500 | 0 | Sub-section headings |
| `h4` | 15px | 500 | 0 | Minor labels |
| body | 15–17px | 400 | 0 | UI copy, navigation |
| `label-meta` | 11px mono, uppercase | 500 | 0.12em | Metadata strips, section number labels |

**Minimum text size: 11px**, everywhere including the admin SPA. Sizes in rem that can drop below it at the compact 15px root (the smallest of the three) use `max(11px, <rem>)` (the `text-xs` and `text-label` tokens do this). The fluid sizes of `display-1` (`--step-5`), `.display-serif` (`--step-4`), `h1` (`--step-3`) and the blog prose (`--step-0` to `--step-2`) come from tokens in `src/styles/tokens.css`.

All headings use `--font-sans` — including h2/h3/h4 *inside* blog prose, so the TOC and the article structure stay in the same voice as site chrome. The exceptions are the post `<h1>`, the blog-index `<h2>` titles and the post titles in the home `06 / WRITING` rows (`<h3>` with `.display-serif-row`, one step smaller at `--step-3`), which take `.display-serif` (Piazzolla) so the blog has its own editorial voice against the geometric chrome. `label-meta` uses `--font-mono`. Blog post body prose uses `--font-serif` (Piazzolla) at a fluid 15 to 17px at the default 16px root (`--step-0`, rem-based, so it follows the Settings size), line-height 1.7, `letter-spacing: 0`, `font-feature-settings: "kern","liga","clig","calt"`, max-width 46rem (~70ch with Piazzolla).

### Hierarchy Rules

- Create depth through **weight** (400 → 500), **opacity** (`/70`, `/50`, `/30`), and **rule weight** — not through font switching
- Opacity layers: primary text full, secondary at `/70`, tertiary at `/50`, decorative at `/25`–`/35`
- `--font-mono` appears only where its character is load-bearing: code, status output, numbered labels
- Base font size: 16px (user-configurable in Settings: 15px compact / 16px default / 17px large via `--font-size`, `settingsStore.ts`)
- Line height: 1.4 for headings, 1.7 for prose, 1.5 for UI labels
- Tabular figures on all numeric data: `font-variant-numeric: tabular-nums`

---

## 4. Component Stylings

### Operator Panel Kit — Primary Design System

Flat bordered containers replace the former macOS window chrome. No traffic lights, no drop shadows, no rounded corners beyond 2px.

**Primitives** (`src/components/ui/`, styles in `src/styles/primitives.css`)
- `Panel` draws every flat panel frame: `var(--card)` (or `tone="translucent"`, `var(--panel-bg)`), `1px solid var(--border)`, 2px radius. `clip` sets overflow: `hidden` (default), `clip` (clips without a scroll container, so `position: sticky` children such as the blog TOC keep working) or `visible`. Do not hand-write the border, radius and background again.
- `Reveal` is the entrance fade: a CSS `@starting-style` opacity fade on first render, with `delay` (seconds, for staggers) and `speed` (`fast`, `base`, `slow` = `--dur-*`). The static HTML is already in its final state, so content shows without JS, without `@starting-style` support and under reduced motion. Never ship content at `opacity: 0` in the server HTML. A `transition-*` utility on the same element replaces the fade, so its property list must include `opacity` (as the nav and the blog back link do), or the element goes inside a wrapper Reveal. `instant` skips the fade for above-the-fold LCP content.
- `T` renders a translated string in both languages for server-only sections; `html[data-locale]`, set before paint by `ThemeScript.astro` and kept in sync by `settingsStore`, shows one, so there is no wrong-language flash and no client JS. Sections with no interactive state (the home Links, Projects, Experience and Blog sections) render with no `client:*` directive and use `T`; hydrated islands keep `useLocale().t`.
- Data panels that load on the client (commit log, open source, activity) render their full frame in every state (loading, loaded, unavailable), so the page never shifts, and say plainly when their data is unavailable.

**OperatorPanel**
- Background: `var(--card)`
- Border: `1px solid var(--border)`, `border-radius: 2px`
- No shadow, no traffic lights, no titlebar gradient
- Header row: 32px tall, hairline `border-bottom: 1px solid var(--rule)`
- Header left: `<span class="label-meta">{sectionNumber} / {LABEL}</span>`
- Header right: `titleExt` in `--font-mono` 11px `--muted-foreground-dim`
- Use `statusLine` only for an actual operation status. Show a copyable command only if the terminal accepts it. Report success after the clipboard write completes.

**Terminal kit** (`src/components/Terminal/`)
- `Em` is emphasis text: `--emphasis` at weight 500 (`Terminal/ui.tsx`).

**PanelShell**
- Background: `Panel tone="translucent"`, `var(--panel-bg)` — no blur
- Border: `1px solid var(--border)`, `border-radius: 2px`
- Top label row: `.label-meta` on left, mono 11px `--muted-foreground-dim` on right
- Used for: sidebar widgets, compact real-data panels (build stats, activity, latest post, latest release)

**BootBlock**
- Status prefix format: `OK ·` / `INFO ·` / `WARN ·` — no brackets, no color coding
- Status prefix: `--font-mono` 11px medium uppercase in `--muted-foreground`; line text 13px (`text-mono`) in `--foreground` at /90
- Keep to 4–6 lines maximum; do not use as filler

**Cmd**
- Renders `$ command` prompt line
- Prompt `$`: `--emphasis` at full opacity, weight 500
- Command text: `--foreground` at 0.92 opacity
- Font: `--font-mono`, 15px (`text-mono-lg`)
- Click or Enter copies the command; the row is 44px tall below `sm`, with `active:opacity-70`; the copied tick only fades
- Introduces content sections; acts as a section divider

**OutputBlock**
- Indented output wrapper with fade-in stagger
- Left border: `1px solid var(--rule)`
- Padding-left: `pl-6`, `md:pl-8` (1.5rem, 2rem)
- Font: `--font-mono`; the caller sets size and opacity

**InfoTable**
- Two-column key-value table for structured data (`whois`, project metadata)
- `fieldCodes` mode: IBM 3270 format `[01] KEY ......: value`
- `fieldCodes` mode: key column `--font-mono` 12px (`text-mono-sm`), left-aligned; rows separated by `1px dashed var(--rule)`
- Plain mode: key column `--font-mono` 14px; rows separated by `1px solid var(--border)`
- Value column: `--font-sans` 14px `--foreground` — left-aligned

**SectionHeader**
- Shared component at `src/components/SectionHeader.tsx`. `level` (default 2) picks the heading element: page headers pass `level={1}` and render the `h1`
- Row 1: `.label-meta` left (`04 / PROJECTS`) + right meta (`8 RECORDS · 2025–26`). The number and label keep their width; a long meta truncates
- Row 2: the heading (`h2`, or `h1` with `level={1}`) at 20px Geist Sans — visible, not `sr-only`
- Row 3: `border-bottom: 1px solid var(--rule)`. The rule draws as the header scrolls into view where scroll timelines exist, and on load otherwise (rule A2)
- `marks` prop (default `true`) puts a registration mark on each end of the rule (see "Grid guides and registration marks" in section 5). Set `marks={false}` on narrow or nested headers, for example in `NotFoundIsland` and `PrivacyPageIsland`
- Applied to every home section except the hero, and to every primary page header

**Error flash** (`form-flash` keyframe — for invalid form feedback)
- One-shot `@keyframes form-flash { from { outline-color: var(--destructive); } to { outline-color: transparent; } }`
- Wrapper must have base outline: `outline: 1px solid transparent; outline-offset: 4px; border-radius: 2px`
- Re-triggered via React `key={invalidCount}` remount so repeated failures restart cleanly
- Replaces the AI-cliché horizontal shake animation (`x: [-8, 8, -6, 6, -3, 3, 0]`) for rejected-credentials feedback
- Reduce-motion: already caught by the global reduced-motion rule in `tokens.css` (`animation-duration: 0.01ms`, so the fill-mode end state still applies)

### Buttons

**Primary**
- Background: `var(--muted)`
- Text: `var(--foreground)`
- Border: `1px solid var(--border)`
- Radius: `2px`
- Hover: background shifts to slightly lighter muted value

**Secondary**
- Background: transparent
- Text: `var(--muted-foreground)`
- Border: `1px solid var(--border)`
- Radius: `2px`
- Hover: text lifts to `var(--foreground)`

**Ghost / Inline**
- No background, no border
- Text: `var(--muted-foreground)`
- Hover: text lifts to `var(--foreground)`, 1px underline appears

**Press feedback (all button variants)**
- Use Tailwind `active:opacity-70` for click / tap feedback — a brief 30 % dim on press
- Rule A3: hover and tap states may change opacity, background, underline and outline. They never change width, height, margin, position or scale
- Do NOT use `whileTap={{ scale: 0.9N }}` / `rotate: ±180` / spring bounce — these are AI-slop tells
- Do NOT use `animation: "pulse-scale …"` on status dots — keep ambient dots static

No pill-shaped buttons (9999px radius). No gradient buttons. No oversized CTAs.

### Navigation

- Sticky nav (`src/components/Nav.tsx`): `var(--nav-glass-subtle)` at the top of the page. After the page scrolls it changes to `var(--nav-glass)` and adds `backdrop-blur-sm` (rule A7). The bottom line is `1px solid var(--rule)`
- Rule A7: this nav blur is the single allowed backdrop blur on the public site. The admin SPA has its own `backdrop-blur-sm` on its mobile top bar (`src/admin/components/AdminLayout.tsx`). No other surface uses blur
- Links: Geist Sans 12px (`text-mono-sm`), `var(--muted-foreground)`, `var(--foreground)` on hover
- Active link: `var(--emphasis)` weight 500 with 1px underline rule — no color jump
- Mobile: overlay with `var(--mobile-menu-bg)` fill and a `var(--rule)` top line

### Command Palette

- Component: `src/components/CommandPalette/CommandPalette.tsx`, a Radix Dialog with one combobox input (`role="combobox"`, `aria-activedescendant`) and a `role="listbox"` of grouped options (Pages, Posts, Projects, Actions, Sections). A polite live region reports the result count
- Panel: flat, 1px `var(--border)`, 2px radius, `var(--overlay-shadow)` like other dialogs, max width 40rem, placed in the top third of the viewport, full width and anchored to the top below `sm`. Rows are at least 44px high. The active row uses `bg-muted`, `var(--emphasis)` text and a 2px `var(--emphasis)` left rule, with no accent color. The input border changes to `var(--emphasis)` on focus
- Type: Geist Sans for row titles, Geist Mono for the input, the typed command and the row fields (`label-meta` for group names)
- Motion: opacity only on open and close, none under reduced motion
- Shortcuts: Cmd+K or Ctrl+K (matched by physical key, so it works on any keyboard layout) opens it. This is a modifier shortcut, so the Settings toggle for single-key shortcuts does not gate it. Opener buttons are in the desktop nav and the mobile menu. The hero shows a static hint line. `/` still focuses the footer shell
- Data rule: every row is a real entry (a route, a generated post or project, a theme or locale, the contact email, or a heading on the current page) and shows the equivalent typed command. Rows run through `run()` in `src/lib/commands.ts`, the same registry the footer shell uses. A typed command line also runs on Enter, and its output (or the unknown-command error) shows inside the palette. Post rows show the date label and word count. Project rows show the year and platforms. No invented commands, fields or counts
- Loading: the palette chunk is requested on first open, or on idle after the first pointer or key event. It is not part of the first page load

### Project Entries

- Components: `Projects.tsx` (four home rows, server-only, no client JS) and `ProjectsPageIsland.tsx` (`/projects`)
- The project name is the strongest element: `h3` (17px) on the home page, `h2` (20px) on `/projects`, weight 500 in `--foreground`. No picture, hash, seed or prompt line stands beside it
- Facts line under the name, 14px: platforms, year, status, joined with ` · `. The source is `projects.json`
- `/projects` adds the repository link (`po4yka/<repo>`) with its stars from `/api/github/repos`, and the latest release (tag, month, release count) from `/api/github/releases`. If the API has no value, or the value is zero stars, show nothing. Do not print a placeholder
- Home rows do not show stars or releases, because these need client JS
- Text to read (description, facts, links, technical details) is 14px or larger. Implementation notes and tools stay under a native disclosure

### Repository List

- Component: `OpenSourcePanel`, on `/projects` between the page header and the project list. `ProjectsPageIsland.tsx` fetches the data one time and gives it to the panel and to the project entries
- Content: the four public repositories with the most stars. Each row is one link with the name, the language, the stars and, from `sm`, two lines of the description. The header shows the total stars and the number of repositories
- Height: two rows of two from `sm`, four 44px rows on phones. The loading and unavailable states keep this height, so the project list does not move and its first entry stays in the first viewport

### Not Found Page

- Component: `NotFoundIsland.tsx` on `src/pages/404.astro`, `SectionHeader` with the label `404`
- One statement: the `<h1>` "Page not found" is the only text that names the problem. Do not repeat it as a label, an error line or a large number
- Order: the heading, the requested path, the "Go home" link, the closest matches, then the route lists. The visible text of the link is its accessible name
- Content: every route the site serves is a real link in the static HTML, grouped as Pages, Posts (with their language) and Projects (`/projects/#<slug>`). `404.astro` builds the list at build time from `blogMeta.ts` and `projectsData.ts`, so it never lists a route that does not exist
- Language: all text uses `T`, so both languages are in the static HTML
- Closest match: after the island mounts, it shows the requested path and up to three routes ranked by `closestRoutes` (`src/lib/routeMatch.ts`). Ranking compares the last path segment or `#anchor`, accepts a cut-off slug as a match, and breaks ties toward the language the path asks for. Below the threshold nothing is suggested
- Spacing: groups use `gap`, not `space-y-*`. A child with `m-0` cancels the `space-y-*` margin in Tailwind 4
- Touch: each route is a 44px row below `md`
- `e2e/public-pages.spec.ts` checks "Page not found" and "Go home"

### Footer

- Component: `Footer.tsx`, on every public page: the shell panel, then the copyright line and the links Changelog, Architecture (`/changelog#architecture`), RSS and Privacy
- RSS: the link points to the feed of the current language (`/rss.xml` or `/rss.ru.xml`). Both links are in the static HTML with `data-l`, and `html[data-locale]` shows one
- Touch: each link is 44px high below `md`. The RSS label is narrower than 44px, so it also has `hit-44`

### Changelog Filter

- Page order on `/changelog`: header (`ChangelogHeader.tsx`, server-only), build facts (`BuildStats.tsx`, server-only), the filter and releases (`ChangelogIsland.tsx`), the architecture diagram. The build facts are one strip from `md` and one row per fact on phones. Their last item links to `#architecture`, so a visitor reaches the diagram without a scroll past the releases
- Releases: the newest ones are open. `splitReleases` (`src/lib/changelogGroups.ts`) takes whole releases until they hold at least 12 entries. All older releases go into one native `<details>` per calendar month, closed by default. The summary shows the month and the real counts of releases and entries
- Use native `<details>` only. The browser then opens a group for find-in-page, for a link to a release inside it, and on a page without JavaScript. Each release has its version as its `id`, and the version text links to it (`/changelog#2026.03.27`). A small effect in the island opens the group in a browser that does not do it for a link
- Filter: a `role="group"` of toggle buttons (`aria-pressed`) above the releases: `all`, `feat`, `fix`, `perf`, each with its real entry count from `changelog.ts`
- Buttons follow the Settings toggles: 2px radius, 1px `var(--border)` and `var(--muted)` when pressed, a transparent border otherwise, 44px tall below `md`
- A filter hides entries of other types and any release or month left with none. It opens every month that has a match, and the counts in the summaries follow it. `all` closes the months again. A `label-meta` line (`N / total entries`, `aria-live="polite"`) reports the result
- The default is `all`, on the server and on hydration, so the static HTML holds every entry, also inside the closed groups

### Architecture Diagram

- Component: `src/components/Architecture.tsx`, server-only (no client directive), static HTML at the end of `/changelog` (the page about the site itself), section `08 / ARCHITECTURE`, anchor `#architecture`. The build facts at the top of the page and the site footer link to the anchor
- Content: one inline SVG of the real request paths: browser, the Cloudflare edge route `po4yka.dev/*`, static assets (`.cloudflare/output`), the Worker `po4yka-blog`, `caches.default`, `api.github.com` and D1 `blog-db` (`env.DB`). Three numbered flows: a prerendered page, `/api/github/*` through the cache to GitHub on a miss, and `/admin/*` plus `/api/admin/*` through `withAdmin()` to D1. Every label names code in `cloudflare.config.ts`, `astro.config.mjs`, `src/lib/cf-cache.ts`, `src/pages/api/github/*` or `src/lib/admin-handler.ts`
- No latency, throughput or uptime numbers: the site has no source for them. The only number is `CACHE_TTL_S`, read from the routes
- Text: the SVG is `role="img"` with a summary label; the figcaption is a real, bilingual numbered list (`T`), one item per flow
- Style: 1px `var(--border)` boxes with square corners, the edge as a dashed frame, flows in `currentColor` at 1.5px, labels in Geist Mono 11px. On phones the diagram scrolls sideways at 1:1, so the labels stay 11px. The numbered list and the scroll hint are 14px
- Motion: the flows draw in order as the diagram scrolls into view (`arch-draw`, `src/styles/scroll.css`, rule A2). The default and reduced-motion state is fully drawn
- Budget: 0 KB JS, the SVG under 4 KB

### Activity Heatmap and Sparkline

- Components: `ActivityCalendar` (`/projects`, below the project list, 53 weeks) and `ActivitySparkline` (hero strip, up to 14 UTC dates) in `src/components/Decorations/`. Data: `/api/github/calendar` is the GitHub contribution calendar (GraphQL `contributionsCollection`, needs `GITHUB_TOKEN`; dates are in the GitHub profile time zone, so the grid can differ from the profile graph by a day at the edges); `/api/github/events` returns at most 100 public GitHub events. If a full page ends inside the date range, show only the observed dates, label the sample, mark the first count as a lower bound and omit the average. The heatmap header says "GitHub contributions"
- Heatmap: one `aria-hidden` SVG of 13px cells on a 16px pitch, Sunday-first columns; days after today are not drawn. The SVG stretches to the panel width and never renders below 1:1; a narrower panel scrolls the grid, starting at today. A month label that starts in the last two columns is dropped so it is never cut off. The sparkline is one SVG path with the latest value labelled `TODAY n`
- Heatmap shades: level 0 is no contributions. Levels 1 to 4 split at the quartiles of the active days (`levelScale` in `src/lib/activity.ts`), because a split by share of the maximum put 276 of 306 active days in one shade. Equal counts share a level, and the busiest day is always level 4. The ranges are unequal, so the legend prints the counts behind each swatch and leaves out a shade that no day has
- Readout: a mono line above the chart shows the hovered or focused day (`MAR 14 · 3 CONTRIBUTIONS` on the heatmap, `· 3 EVENTS` on the sparkline), and the totals otherwise. The chart is one tab stop; arrow keys, Home and End move a cursor (a 1.5px outline on a cell, or a 1px guide on the sparkline). A visually hidden table holds every value for screen readers
- States: the frame and chart box render before data arrives, so the height never changes. Loading and fetch failure show `LOADING` or `ACTIVITY UNAVAILABLE` in the readout, inside the same frame
- Motion: heatmap cells use `cell-in`; the sparkline path uses `rule-draw` (rule A1). Under reduced motion both show the final state at once

### Experience Timeline

- Component: the role list in `ExperiencePageIsland.tsx` (`/experience`), an `ol` inside the work history panel
- Rail: one 1px `var(--border)` hairline through a 9px square node per role. The node is filled with `var(--foreground)` while the role runs (`— Present`), hollow otherwise. Both are `aria-hidden`; the dates are text
- From `sm`: a 9rem date column (start, end, location in mono) left of the rail, and the title, company and body right of it. Below `sm`: the rail sits at the left edge, and the dates stack above the title
- No motion on the rail

### Hero Field (rules A4 and A6)

- Components: `src/components/Hero/DitherField.tsx` (`client:idle` island) inside `.hero-zone` (`position: relative; isolation: isolate`). `.hero-field` is absolute, `z-index: -1`, `pointer-events: none`, `aria-hidden`, with a bottom fade mask; it holds `.hero-field-poster` and a `<canvas>`. `.hero-field-row` holds the caption and the pause control. The server renders the poster, the caption and the button, so the static HTML is complete
- Data (rule A8): `src/data/fieldSeed.ts`, generated by `scripts/generate-field-seed.ts` from `git log`: commits per day for the last 13 weeks (91 numbers) and the build hash. It refreshes like `buildMeta.ts` (CI or `BLOG_REFRESH_BUILD_META=1`). The caption names it: `FIELD: 13 weeks of commits to po4yka/blog, built <hash>`, or `FIELD: no data` when the seed is empty
- Look: ink is `--foreground` at `--field-opacity` (0.20), nothing chromatic. Cells are 2 CSS px (coarser only past 720 cells on an axis). Density follows the seed from oldest week (left) to newest (right); the live name is echoed through a glyph mask drawn after `document.fonts.ready` with the CSS weights; a slow triangle-wave drift runs down the rows. `--field-opacity` keeps `--muted-foreground` and every brighter text token at 4.5:1 or more over a solid ink pixel in both themes (worst case `--muted-foreground`: 4.92:1 dark, 5.15:1 light). `--muted-foreground-dim` is 3.47:1 on field ink, so no text over the field uses it: the hero meta strip and the shortcut hint are `--muted-foreground`, and text inside the solid `whois` panel does not sit on the field. The value was 0.10 until the field read as noise; 0.20 makes the 13 weeks of commits a visible relief. Recompute before raising it
- Loop (A4): 15 fps at most, half resolution, DPR 1; paused off-screen, when the document is hidden and by the visitor. Per frame, column density and row wave are tabled once and the pointer math runs only inside the pointer box. Lazy JS 2.6 KB gzip (budget 6 KB)
- Pointer (A6): only under `(pointer: fine) and (hover: hover)`, only while the field is live and not paused. The dither near the pointer samples up to 7 cells further out inside an 18 cell radius. No listener exists on coarse pointers or in any still or paused state. It never moves layout and nothing depends on it
- Poster: frame 0 of the same field without the name mask, painted through `mask-image`, never the LCP element. It shows before the canvas draws and stays under data saver. One poster per layout range (`public/field-poster-{phone,small,tablet,desktop}.png`, below 480px, 480 to 767px, 768 to 1023px, 1024px and up), generated by `scripts/generate-field-poster.ts` at 1 image px per cell and drawn at 2 CSS px per cell, never stretched, so its cells match the canvas. Each is sized to the largest field in its range; a narrower field shows the poster's left part, so the density spread differs a little from the canvas, which fits all weeks into the layer's width. A visitor loads only the one their layout matches (7.4 to 11.4 KB, budget 20 KB each). The media queries in `theme.css` mirror the generator's `POSTERS` table
- Pause control: a real `<button>`; its label names the action (`pause field` or `resume field`, localised) and there is no `aria-pressed`, so the state is said once. Paused, it has the `var(--muted)` background. Its 44px hit area is a `::after`, so the caption row keeps its one-line height. It is hidden (keeping its space) until the field is live
- States by `html[data-effects]` and motion: live (effects full, motion allowed) is canvas, loop and pointer. Reduced (effects `reduced` or `data-motion="reduce"`) is one still canvas frame with the name mask. Data saver (`navigator.connection.saveData`) creates no canvas and keeps the poster. Off removes the canvas, the poster and the caption row

### Effects Setting

- Settings shows `effects: full / reduced / off` (`settingsStore.ts`, persisted, storage version 4 with a migrate that keeps every other preference). `ThemeScript.astro` sets `html[data-effects="reduced|off"]` before paint; no attribute means full. Every effect reads only the DOM: motion runs when `data-motion` is not `reduce` and `data-effects` is absent or `full`
- It governs the hero field, decode, the lightbox morph and the theme wipe (reduced and off use the plain fade). It is the rollback switch for the new effects: a visitor can turn them off without a deploy

### Decode

- `src/lib/decode.ts`, one delegated observer started from `MainLayout.astro`. An element with `data-decode` swaps its letters and digits for mono Latin glyphs and settles left to right over `--dur-slow` (420 ms), once when it first enters the viewport and again when its value changes. Inline script, 1015 B gzip (budget 1 KB)
- Only monospace values decode (a runtime check skips anything else): a same-length scramble then has the same width, so nothing is pinned and no layout changes. Used on the hero field caption numbers, on the build panel (date, hash, Astro version, counts), the release tag, and the post cover section numbers. Not on prose, not on locale-dependent text React re-renders, never on SectionHeader numbers
- `data-decode="hover"` also decodes when the pointer enters the element's `.group` row or keyboard focus lands inside it (`.group:focus-within`). No element uses it now
- The final text is in the server HTML; during a decode the element has `role="img"` and an `aria-label` with the final text. Frames write into the existing text node. React hydrates an island asynchronously, so an island never renders `data-decode` on the server: it adds the attribute after it mounts (`useClientValue`), and the observer picks it up then, so React never sees a scrambled frame
- Off under `data-motion="reduce"` and when `data-effects` is not `full`

### Footnotes and Math (blog prose)

- A GFM footnote is one `<li>` inside `section[data-footnotes]`; nothing is duplicated (`src/lib/rehype-footnotes.ts`, `FootnotePopover.astro`). Notes sit in the right margin only when the article column (`.blog-article` container) is at least 59.5rem wide (46rem prose, 1.5rem gap, 12rem note) and the browser supports anchor positioning. Below that, each note opens as a native popover from its reference (light dismiss, Esc, focus returns to the reference). Without JavaScript the notes stay a list at the end of the post, and print always shows a numbered list
- Russian posts get Russian labels for the screen-reader heading and the backref; the sr-only `#footnote-label` heading has no permalink and is not in the TOC. References and backrefs have 44px hit areas on coarse pointers (neighbouring references can overlap; the later one wins)
- Math: `remark-math` reads `$...$` as inline math, so two dollar amounts in one paragraph (`$5 and $6`) render as math. Write `\$5` in MDX. `KatexStyles.astro` loads the KaTeX stylesheet only on posts whose HTML contains math (`hasMath`, which also sees math inside JSX components)

### Mobile Status Bar and Sheet (below md)

- Below 768px the StatusLine is a one-line bar fixed to the bottom, `2.75rem` plus `env(safe-area-inset-bottom)`, with a 1px `--rule` top line on `--background`. It shows the mode, the path and the scroll position. Its gutter is `--grid-pad`, widened by the safe-area insets. The whole bar is one button; its name is the visible text plus an sr-only localised "open status" suffix
- It opens a native modal `<dialog>` bottom sheet (at most 70vh, flat, 2px top radius): mode, path, theme, language, position and build, then the shortcuts and back-to-top actions. Rows and buttons are at least 44px; Esc, the backdrop or the close button close it and focus returns to the bar. No motion. From `md` up the desktop bar takes over and an open sheet closes
- On posts with a table of contents the MobileToc bar owns the bottom edge: the status bar is `display: none` there, and an open sheet closes as soon as the TOC bar appears (a MutationObserver on `documentElement`, which survives page swaps)
- The command line's copy action is announced through one shared, visually hidden live region ("Command copied")

### Post Covers

- Component: the `figure` at the end of `PostHeader` (`src/components/blog/PostHeader.tsx`), after the `h1`, its `time`, the tags and the "also available as" line, full prose width at a 9.2:1 ratio (4 CSS px per cell at the 46rem header width). The art is `aria-hidden`; the caption and the section numbers are real text
- Source: `CoverArt` (`src/components/blog/CoverArt.tsx`) renders `coverArt` from `src/lib/cover.ts` as an inline SVG in the server HTML: a 184x20 1-bit minimap, one group per block, its pixels split by Bayer rank and its rule or frame as one stroke. `coverPixels` gives the same pixels as a raster for the OG card
- Seed (rule A8): the post's outline, read from its MDX by `articleOutline` in `scripts/generate-blog-data.ts` and stored as `outline` in `blogData.ts` (tokens such as `h2 p38 f14 c6`). The x axis is reading order. Each block takes columns in proportion to its estimated rendered height in lines (prose and lists from their word count, code from its line count, a figure 14 lines), at least 3 columns, with one paper column between blocks
- Marks: an h2 is a full-height 1-column rule, an h3 a shorter one, deeper headings match the content height; prose is a light ordered dither, code a dense one, a list rows of dots, a figure an empty frame. One cover per language, like the OG images
- Each visible section number links to its heading. Below `sm` the numbers wrap in separate 44 × 44 px targets. At wider sizes align the numbers to the cover columns. Omit a number within 12 columns of its predecessor and keep its rule.
- Caption: `cover: <words>, <sections>, <figures>, <code blocks>` in `.label-meta`, with localized plurals; a kind the post does not have is left out
- Colour: strokes in `currentColor` at `var(--foreground)` 60%
- Print-in (once, on load): rules draw top to bottom (`cover-stroke`, `--dur-base`, `--ease-step-8`), frames trace round 160 ms later, then the dither appears rank by rank, sparse pixels first (`dither-in`, 30 ms per rank), each block delayed by its position, so the cover prints in reading order in about 900 ms. Dense code settles last. A post opened from the blog list does not print again (`html[data-cover-arrived]`)
- Reading progress (`useCoverMap`, rule A2): the read part keeps full ink and the rest falls to 35% once the reading line passes the top of the content. The position is linear inside each section, between the h2 anchors, so it matches the cover columns. A JS-written custom property, not a scroll animation, so it also works under reduced motion
- Hover and focus (rule A3): pointing at a section on the cover, or focusing or hovering its number, dims the other blocks to 30% and swaps the caption by opacity for `§<n> <heading> · <figures>, <code blocks>`. A click on a section goes to its heading, a click on a frame to its figure. Figures link only when the page has exactly as many figures as the outline. The art is a pointer enhancement: the keyboard and screen reader path is the numbers (a `nav` named "Sections on the cover", each link padded to a 44 px hit area) and the TOC
- TOC map: on `lg` and up the sticky TOC shows the same cover turned to run top to bottom (2 px a cell, 40 px wide) beside the list. It follows reading progress, and the frame of the figure in the middle band of the viewport fills at 40%
- Blog list strip: each `/blog` row shows the cover at the header width, 46rem (4 px a cell and 736 px at the 16px root; the row width on phones), so the strip is the row's image and the morph into the header cover keeps its size. At rest only ranks 0 and 1 show; on row hover or focus the later ranks dissolve in, 40 ms per rank. Under `(hover: none)` the strip shows full density at rest. The strip and the header cover share `view-transition-name: post-cover-<slug>`, so opening a post morphs the strip into the header cover (`--dur-base`, rule A1)
- Home rows: the first `06 / WRITING` row on the home page (the newest post) shows the same strip under its title. Only one row has it, so the section holds one signature (rule A11). It has no `view-transition-name` (only the `/blog` list marks the cover as arrived)
- OG card: the same pixels, in the meta grey, as a 992px band between the title and the footer row of `public/og/<lang>-<slug>.png`
- Budget: no new JS on the list; on the post page the hover state and `useCoverMap` (one scroll listener throttled to a frame, one IntersectionObserver)

### Tags / Platform Badges

Two styles, both flat with a `2px` radius (never pill-shaped):

- **Status tag** — the `Tag` primitive (`src/components/Terminal/ui.tsx`): transparent, `1px solid var(--border)`, Geist Mono 11px (`text-xs`) uppercase, tracking 0.08em, `--muted-foreground`. The `highlight` variant uses `--emphasis` text and a `var(--foreground)` border. Use it for states and types: `FEATURED`, `NEW`, changelog types (`feat`, `fix`, `perf`; `highlight` marks a breaking change)
- **Tech chip** — `var(--muted)` fill, `--muted-foreground` text, no border, Geist Sans 11px (`text-xs` on `/projects` and `/experience`, `text-label` in the home Experience list; both tokens are 11px). Use it for stack and skill lists
- Use both sparingly. The Tag primitive has no hover state; the `/experience` tech chips shift to `--foreground` text on hover and draw their connector lines (see `draw-line`)

### Blog List Items

- Hover interaction: underline appears via `clip-path: inset(0 100% 0 0)` → `inset(0 0 0 0)`
- Underline: a 2px `var(--foreground)` line at 0.85 opacity
- Transition: `clip-path` over 0.35s with `--ease-step-8` (stepped)
- No card containers for blog lists — editorial rows only

---

## 5. Layout Principles

- **Max content width:** `--grid-max` (1240px) in `src/styles/tokens.css`, used by the page shell, nav and footer
- **Grid:** 12-column CSS grid primitive (`.page-grid` in `src/styles/theme.css`): `grid-template-columns: repeat(var(--grid-cols), minmax(0, 1fr))` and `gap: var(--grid-gap)` (1.5rem). It has no padding. The page gutter is `--grid-pad` on the page shell (`MainLayout` `<main>`, `Nav`, `Footer`, `StatusLine`): 1.5rem, 2.5rem from 768px and 3rem from 1024px
- **Base radius:** `2px` — sharp, Swiss-derived; no soft rounded corners on panels
- **Atmosphere (rule A11):** one signature per viewport, never two decorative blocks adjacent. Each decorative block is backed by real data (see section 10) and relates to a real mobile dev tool (adb, gradle, xcode, fastlane, git, ktlint). There is no fixed count of decorative blocks per page.
- **Asymmetric over symmetric:** editorial, off-center compositions. Vary section layout while keeping the same design language.
- **Whitespace:** generous. Panels need breathing room. Never pack sections tightly.

**Grid column assignments:**
- Hero: from 1024px the name is one line across cols 1–12 (it is the page's one display moment and the only element that uses the full grid as type); under it, identity (role, intro, meta strip, CTAs) cols 1–7 and the `whois` spec-sheet panel cols 8–12; the latest post spans half the strip beside GitHub activity and releases. Below `sm` only the post remains. The build panel follows the release notes on `/changelog`. The name is on two lines (given name, family name) at `--step-6` (`.display-name`). The hero is static server markup in `src/components/Hero/` with no island on the identity path, so the name is in the HTML in both languages and the `h1` paints at once with no reveal. Only `ActivitySparkline` and `LatestReleasePanel` (both `client:visible`) are islands; the sparkline draws its dated labels only after its data arrives, so the static HTML never bakes in the build date. Both fetch from GitHub, and neither hydrates on mobile, where both are hidden
- Blog post: two-track layout on `lg+` — article column (capped at 46rem prose) + `14rem` sticky TOC sidebar (`lg:grid-cols-[minmax(0,1fr)_14rem] gap-10`). Below `lg` the sidebar hides and the article spans full width of the `LessViewer` panel, prose still capped at 46rem. The TOC is built at build time from the headings, so it is in the static HTML. On `lg+` the active item shows a 1px `--emphasis` line on its left edge that grows with the scroll position inside that section (`--section-progress`). Below `lg` a fixed bottom bar shows the active section and a "Contents" button that opens a native `<dialog>` bottom sheet with the same list. A 1px reading progress rail (`.progress-rail`) at the top of the viewport shows the scroll position of the post. The post body has no entrance fade (`LessViewer instant`), because it is the largest contentful paint element. On touch devices (`hover: none`) the heading permalinks are always visible and have a 44px tap target.
- Project list: a single column on the home page and on `/projects` a sticky index (3 cols) beside the entry list (9 cols)
- Experience timeline: a 9rem date column left of the rail, entries right of it (see "Experience Timeline")

**Good layout patterns:**
- Split hero: identity display + operator sidebar (desktop only)
- Project rows that start with the name, then the facts (platforms, year, status) and a short description
- Experience roles on a rail with the dates on the left
- Editorial stacked blog list with strong metadata

**Avoid:**
- Three equal cards in a row as the default
- Identical section structure repeated throughout
- Full-width background fills on every section
- Atmospheric blocks hidden behind primary content

### Grid guides and registration marks

The page shows its 12-column grid as faint vertical hairlines (guides) and a small crosshair (registration mark) on each end of a `SectionHeader` rule. Styles are in `src/styles/grid.css`. Both are decoration only.

**Body column** (`.col-body`, `src/styles/grid.css`): from 1024px the content of each numbered home section (`02` to `06`) starts on column 4. The `SectionHeader` keeps the full 12 columns and its text starts on column 1, so the label and heading stand left of the body and the body text keeps a short measure. Full-width data panels (git log, activity calendar) and the hero keep all 12 columns. Use it only on a direct child of a container that spans the page grid

**Tokens** (`src/styles/tokens.css`, "Layout grid" block)
- `--grid-max`: 1240px
- `--grid-cols`: 12
- `--grid-gap`: 1.5rem. It equals the `gap-6` of the 12-column grid on `/projects`, so its columns line up with the guides
- `--grid-pad`: the page gutter, 1.5rem, 2.5rem from 768px, 3rem from 1024px
- `--grid-line`: `color-mix(in oklab, var(--border) 55%, transparent)`, the guide colour in both themes
- `--mark-size`: 7px

**Guides.** `MainLayout.astro` renders a `.grid-guides` layer before `<main>`: `position: fixed`, `inset: 0`, `z-index: -1`, `pointer-events: none`, `aria-hidden="true"`, with 12 empty `<span>` elements in a `.page-grid`. It is plain markup with no island and no JavaScript. Its content box equals the content box of `<main>`, so the first and last guide sit on the panel edges. The layer paints above the page background and below every panel, so panels hide the lines and transparent sections show them.

**Marks.** A `SectionHeader` with `marks` (default `true`) gets the `.reg-marks` class. Two 7px crosshairs (`::before` and `::after`, `--muted-foreground-dim`) sit on the bottom corners of the header, centred on the outer guides. `marks={false}` turns them off for narrow or nested headers.

**When shown.** Guides and marks show only from 1024px (`lg`), where the 12 columns exist. Below 1024px the layouts have one column and a line would cross running text.

**Toggle.** The Settings page has a "grid guides" setting (`gridGuides`, default on). `ThemeScript.astro` sets `data-grid="off"` on `<html>` before first paint when the visitor turns it off, and `settingsStore` keeps the attribute in sync. Under `html[data-grid="off"]` both guides and marks are hidden.

**Print and forced colors.** Guides and marks are hidden in `@media print` and in `@media (forced-colors: active)`. The hiding is on purpose: in those modes the lines add noise and no meaning.

**Hero exception (rule A11).** The hero does not use `SectionHeader`, so the hero panel has no marks. The first marks are on the About header below it, which shows in the first viewport only on tall screens.

**Guides and marks are the baseline (rule A11).** They are the page grid, not a signature: they do not count toward the one signature per viewport, and a signature (for example the hero field) sits on top of them.

**Alignment rule.** Full-width panels and the 12-column grid on `/projects` sit on the guides. A new layout uses the same gutter (`--grid-pad`), the same gap (`--grid-gap`) and column spans of the `.page-grid`. Do not add a second grid with other values.

---

## 6. Depth & Elevation

Depth comes from **background tone shifts** and **hairline borders** — not shadows.

| Surface | Treatment |
|---------|-----------|
| Page canvas | `var(--background)` — no shadow, no border |
| Operator panel (`OperatorPanel`) | `Panel`: `var(--card)` + `1px solid var(--border)` |
| PanelShell widget | `Panel tone="translucent"`: `var(--panel-bg)` + `1px solid var(--border)` |
| Sticky nav | `var(--nav-glass-subtle)`, then `var(--nav-glass)` + blur after scroll (rule A7), with `border-bottom: 1px solid var(--rule)` |
| Nested containers | `var(--muted)` — no shadow |
| Loading indicators | A `LOADING` readout inside the same frame, at its final height — no skeleton, no shimmer |

**Zero shadows on:** panels, buttons, tags, blog list items, footer, any flat surface. Shadows are reserved for floating overlays (dialogs, dropdowns) only.

---

## 7. Do's and Don'ts

### Do
- Use operator panels (`OperatorPanel`, `PanelShell`, both built on `Panel`) as the primary content framing unit
- Use `SectionHeader` with numbered labels (`04 / PROJECTS`) at the top of every major section except the hero
- Build hierarchy through weight (400→500), opacity layers, and hairline rules — not color
- Keep terminal output real, not invented: it comes from real data or a real captured run of a real tool (`adb`, `gradle`, `xcode`, `fastlane`, `git`, `ktlint`). Never write output for a tool that did not run
- Hide the GitHub-fed hero panels on mobile (`hidden sm:block`) to keep content scannable
- Use underline-on-hover via `clip-path` animation — not color jumps
- Respect reduced motion — `<html data-motion="reduce">` is set before paint when the OS asks for it or the visitor turns motion off in Settings; `tokens.css` cuts CSS animations and transitions under it, and Motion animations follow the same setting because `MotionProvider` reads the settings store (not the attribute)
- Use tree-branch unicode (`├──` `└──` `│`) inside panel list content for terminal density
- Use IBM 3270-style field codes (`[01] KEY ......: value`) in InfoTable for dense data display
- Use `.label-meta` (mono 11px uppercase letter-spaced) for all metadata strips and the section label after the number (the number itself is Geist Pixel, rule A10)
- Use `font-variant-numeric: tabular-nums` on all numeric data
- Seed generative art from real inputs only and print the seed in its caption (rule A8): the outline of the post (its headings, prose, lists, code and figures in reading order) for post covers. Allowed seeds are build-time `git log` day counts, GitHub public events, `projects.json` fields, and a post's slug, word count, block structure and publish date

### Don't
- No chromatic accent colors — no purple, no teal, no amber as accent
- No gradient backgrounds or buttons
- No drop shadows on flat panels or cards
- No glassmorphism on any surface. The one backdrop blur is the nav blur (rule A7, plus the admin top bar)
- No pill-shaped buttons or container radii beyond 2px
- No generic SaaS card grids
- No fake metrics or KPI cards presented as real data — if there is no real data source, do not render the widget
- No Matrix/hacker aesthetic — no green-on-black, no code rain, no CRT bezels
- No phosphor glow, no scanlines, no cursor-glow, no parallax, no mouse-follow
- No more than one decorative signature per viewport (rule A11)
- No stacking two decorative blocks back-to-back
- No ASCII art illustrations — box-drawing characters for structure are fine; character art is not
- No `--font-mono` for body text or headings — monospace is demoted to code and operator labels only
- No `whileTap={{ scale }}` / `whileTap={{ rotate }}` — bounce-on-press is an AI tell; use `active:opacity-70` (rule A3)
- No hover or tap state that changes width, height, margin, position or scale (`whileHover` and `whileTap` included) — hover feedback is opacity, background, underline and outline only (rule A3)
- No `animation: "pulse-scale …"` on status dots or anywhere else — status dots stay static
- No legacy tokens: `--accent`, `--accent-N`, `--phosphor-glow`, `--titlebar*`, `--window-shadow*`, `--dot-dim`, `--signal-*` were all deleted — do not re-introduce them
- No `text-accent` / `bg-accent` / `hover:text-accent` classes — use `text-foreground font-medium` / `bg-muted` / `hover:underline` instead

---

## 8. Responsive Behavior

**Breakpoints (Tailwind defaults):** `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px

| Element | Mobile | Desktop |
|---------|--------|---------|
| Hero `whois` panel | Stacked below the identity | Cols 8–12 |
| Hero panel strip | Latest post only below `sm` | Latest post on the left, activity above releases on the right |
| Hero layout | Stacked, identity-first, two-line name | One-line display name across 12 columns; under it identity text left + `whois` right |
| Projects | Single column, with technical details on `/projects` | Same, with a sticky index on `/projects` |
| Navigation | Hamburger → `var(--mobile-menu-bg)` overlay | Horizontal with border-bottom rule |
| Blog post body | Full width, prose capped at 46rem; fixed bottom TOC bar with a bottom sheet | Article + 14rem sticky TOC; prose capped at 46rem |
| Font size | Same on every width: 15px compact / 16px default / 17px large (Settings) | Same |

**Touch targets:** minimum `44×44px` for all interactive elements on mobile. **Mobile-first rule:** design both intentionally — do not collapse desktop into mobile.

---

## 9. Agent Prompt Guide

### Quick reference for UI generation

```
Stack: Astro 7 + React 19 + TypeScript + Tailwind CSS 4 + Motion library
Primary font: Geist Sans (all UI + headings, including h2/h3/h4 inside blog prose)
Mono font: Geist Mono (code, terminal output, label-meta strips)
Pixel font: Geist Pixel (decorative counters only, never body or labels)
Serif font: Piazzolla (blog prose and blog titles only — .prose-blog block text and .display-serif titles)
Dark bg: #0b0b0c | Card: #141416 | Emphasis: #ffffff
Light bg: #f5f3ee | Card: #fefefc  | Emphasis: #000000
Border: rgba(233,232,228,0.10) dark | rgba(16,16,18,0.16) light
Rule:   rgba(233,232,228,0.14) dark | rgba(16,16,18,0.20) light
Radius: 2px base | Body: 15–17px Geist Sans | label-meta: 11px Geist Mono caps
Grid: 12-column, max-width 1240px
```

### Section number convention

Every home section except the hero, and every primary page header, uses `<SectionHeader>`. The hero has a plain `01 / IDENTITY` label (`HeroText`) and a `whois` `OperatorPanel` numbered `01` (`HeroWhois`). `/changelog` carries two headers that share `08`, one per section of the page:

```
01 / IDENTITY    — Hero (plain label + whois OperatorPanel, not SectionHeader)
02 / ABOUT       — About
03 / CONTACT     — Links
04 / PROJECTS    — Projects
05 / EXPERIENCE  — Experience
06 / WRITING     — Blog preview (home)
07 / WRITING     — Blog index
08 / CHANGELOG   — Changelog
08 / ARCHITECTURE — Architecture diagram (second header on /changelog)
09 / SETTINGS    — Settings
10 / PRIVACY     — Privacy
!! / 404         — Not found page
```

### Operator panel prompts

**New content section:**
```
Wrap in <OperatorPanel label="SECTION-NAME" sectionNumber="04">.
Background var(--card), border 1px solid var(--border), border-radius 2px.
No shadow, no traffic lights. Header row label-meta left + titleExt right.
```

**Status output:**
```
Use <BootBlock> only for real status that the page can read from a real source
(build data, API state, a captured run). Do not narrate a page load.
Do not invent lines to fill the block. Without real status, omit the block.
Lines use "OK ·" / "INFO ·" / "WARN ·" prefixes.
Prefix --font-mono 11px medium uppercase var(--muted-foreground); text 13px foreground /90.
No color coding. Keep to 4–6 lines.
```

**Sidebar widget:**
```
Use <PanelShell> (Panel tone="translucent", var(--panel-bg)), 1px var(--border)
border, 2px radius. Top row: label-meta left, mono 11px muted-foreground-dim right.
Fetch once on hydration; never poll. Keep the frame and height while loading or on failure.
```

**Identity display:**
```
Use <InfoTable fieldCodes> inside <OperatorPanel label="whois — po4yka" sectionNumber="01">.
Key column: --font-mono 12px muted-foreground, left-aligned.
Value column: --font-sans 14px foreground left-aligned.
Row separator: border-bottom 1px dashed var(--rule) (fieldCodes mode).
```

### Typography guidance

- Use `--font-sans` for everything except code, terminal output, `.label-meta` strips, and `.prose-blog` body paragraphs
- Use `--font-serif` inside `.prose-blog` body text and, via `.display-serif`, on the post title, blog-index titles and home post-row titles only. Headings inside the prose stay in `--font-sans` — do not switch the TOC or h2/h3 to serif
- Use `display-name` (`--step-6`, 3 to 7.5rem, and 3 to 10.5rem on one line from 1024px, wt 300 given name and 650 family name, tracking -0.035em) for the hero name only; use `display-1` (clamp 40–64px, wt 500, tracking -0.028em) for other page-level identity
- Use `display-2 display-serif` (Piazzolla, clamp 30–44px, wt 560) for blog post titles and blog-index titles (the home post rows add `.display-serif-row`, `--step-3`); plain `display-2` elsewhere
- Use `h2` (20px, wt 500) for section headings inside `SectionHeader`
- Never use `--font-mono` for prose or headings
- Do not extend `--font-serif` beyond blog prose — no serif on project cards, experience blocks, settings, or any chrome surface

### Motion guidance

Durations and easings come from the tokens in `src/styles/tokens.css`: `--dur-instant` 80ms, `--dur-fast` 150ms, `--dur-base` 240ms, `--dur-slow` 420ms, `--dur-scene` 700ms; `--ease-out`, `--ease-in-out`, `--ease-step-8`, `--ease-step-24`. `src/lib/motion.ts` mirrors them for Motion (`duration`, `ease`), and a unit test keeps the two in sync. Use a token, not a raw number, in new code.

**Rule A1. Motion classes.** Motion is allowed when it carries state. These are the only permitted classes today:
- Enter reveals: opacity fade on first render (`Reveal`)
- Draw-ons for rules, frames and SVG paths
- Scroll-linked progress and reveals, under rule A2. The blog reading progress rail and the per-section TOC line are scroll-linked state. The rail keeps tracking under reduced motion, because it shows position and not decoration. Browsers without scroll timelines use a script that sets the same value
- Hover, press and focus feedback, under rule A3
- Page and shared-element transitions, and the theme wipe (`src/styles/transitions.css`). The root crossfade on a page change is `--dur-base` and the main content fade is 200 ms. The post body slides in at 300 ms. The title of a post morphs from the blog list to the post page at `--dur-base`. A theme change from a visitor control shows a circular wipe at `--dur-base` that grows from that control, or from the viewport centre when the change comes from the keyboard or the terminal. All of these are off under reduced motion. A browser without the View Transitions API navigates and changes theme without animation. The home blog preview has no title morph. The blog image lightbox expands from the clicked inline image to the lightbox image and shrinks back on close, as one `lightbox-figure` group at `--dur-base` with `--ease-in-out` (`src/components/ImageLightbox/sharedElement.ts`); the exiting lightbox image is hidden on close, so one copy of the figure is painted. It waits up to 150 ms for the image to decode. It is off when the thumbnail is off-screen, and `?fig=` deep links and in-lightbox navigation are not animated.

- Live figure state transitions, under rule A12. Added with the first live figure, the fat-header probe in "The Network Isn't Broken Everywhere"

Existing state feedback stays as it is (menu open, form flash and the terminal caret blink). It is not a new class, and no new loop may use it. All other motion stays banned. A later phase adds a class (text decode, chart transitions, the hero field) only with its own amendment in the PR that first uses it.

**Rule A2. Scroll effects.** Use CSS `animation-timeline` first, behind `@supports (animation-timeline: view())` and `@media (prefers-reduced-motion: no-preference)`, and not under `data-motion="reduce"`, except for a position-state indicator (the blog reading progress rail), which keeps tracking under reduced motion because it shows where the visitor is and not decoration. The default state is the finished, visible state: content, full-page capture, print and no-JS views show the end state, and a rule whose header is 48px or more above the bottom of the viewport is fully drawn. Do not move content to `opacity: 0` and wait for scroll. Scroll-jacking and smooth-scroll libraries stay banned. `Reveal` stays a load-time fade, so below-the-fold content fades at load before the visitor reaches it. The `SectionHeader` rule (`.rule-scroll`, `src/styles/scroll.css`) is the first scroll-linked effect.

**Rule A3. Hover and tap.** Hover, press and focus states (CSS or `whileHover` and `whileTap`) may change opacity, background, underline and outline. They never change width, height, margin, position or scale.

**Rule A12. Live figures.** An `<AnatomyFigure>` (a live isometric figure from havamal's anatomy pipeline, or an interactive diagram: a diagram-design figure whose live layer lights the path the reader picks) may move its parts to the state the reader picks with a key or a click: the cards of the fat-header probe feed in and its blade drops. The motion shows the figure's state: the parts and the readout come from one model. Nothing moves until the reader acts, and each transition settles and stops. There is no idle tour, no auto-advance and no loop (the hero field stays the one ambient loop, rule A4). Under reduced motion, the site's or the system's, the figure jumps to the end state and still answers input. Off-screen it does not animate. Without JavaScript the still SVG shows the same end state.

**Rule A9. Weights.** Use weights 400 and 500 for body and chrome, and 600 for emphasis (`.prose-blog strong` is 600; `.display-serif` is Piazzolla 560). The one exception is a variable-weight display moment on the hero name: the `.display-name-given` span at 300 and the `.display-name-family` span at 650 on the `wght` axis of Geist Sans (the `h1` itself stays 500). No other element uses 300 or 650.

Permitted:
- Fade-in stagger on mount (signals list structure) through `Reveal`: terminal rows 40–60ms (`stagger.fast`, `stagger.base`), editorial list rows 120ms (`stagger.list`): an `@starting-style` opacity fade on first render at `--dur-fast`, `--dur-base` or `--dur-slow`, no travel
- Opacity shift on hover (100ms, no color change)
- Underline clip-path animation on links (0.35s, `--ease-step-8`)
- `active:opacity-70` on button press (CSS `:active` pseudo, not Motion whileTap)
- Background colour shift on hover for list rows (to `var(--muted)`)
- Mobile menu height/opacity `AnimatePresence` (functional state change)
- `.form-flash` one-shot outline for invalid form submission (450ms)
- `blink` keyframe on TerminalPrompt caret (focused-input indicator)
- `rule-draw` keyframe on SectionHeader hairline, the panel header hairline (`DrawnRule`) and the active nav-link underline (steps(24) left→right plotter wipe). The SectionHeader rule draws as the header scrolls into view where scroll timelines exist (rule A2), and on load otherwise. Panel rules always draw on load, after their Reveal delay. The nav underline replays on route change
- `draw-line` keyframe on the /experience tag connectors (`TagConnections`, `src/styles/theme.css`): a one-shot `--dur-base` `stroke-dashoffset` draw when a tag is hovered, delayed `stagger.base` per line. Hover enrichment only; the connector SVG is `aria-hidden`
- The hero field loop (rule A4): the one ambient loop on the site, at 15 fps and half resolution, paused off-screen, when hidden and by the visitor, with a visible pause control and the effects setting (see "Hero Field")
- Pointer response (rule A6): the pointer displaces the hero field's dither only, on fine pointers, while the field is live; nothing else follows the cursor
- Decode (`src/lib/decode.ts`): monospace values settle from glyphs to their final text over `--dur-slow`, once on entering the viewport and again when the value changes (see "Decode")
- `arch-draw` keyframe on the architecture diagram flows (`.arch-flow`): a scroll-linked `stroke-dashoffset` draw under rule A2, finished by default
- Post cover print-in: the `cover-stroke` and `dither-in` keyframes, once on load (see "Post Covers")
- Dither dissolve on row hover or focus: the late Bayer ranks of a blog list strip appear 40 ms apart, by opacity
- Reading progress on the post cover and the TOC map (rule A2), and the list-to-post cover morph (rule A1)
- `cell-in` keyframe on the activity heatmap cells (`ActivityCalendar`): a one-shot `--dur-fast` opacity fade after the data arrives, delayed 20 ms per week column. The hero sparkline path draws once with `rule-draw`
- `progress-rail` keyframe on the blog reading progress rail (`src/styles/scroll.css`, rule A2)
- `theme-wipe` keyframe for the circular theme change (`src/styles/transitions.css`)
- Live figure transitions (rule A12): the parts of an `<AnatomyFigure>` move to the state the reader picked and stop; no tour or loop

Not permitted:
- Parallax, cursor-follow (the hero field's rule A6 pointer response is the one exception), scroll-velocity tickers
- Color jumps or accent flash on hover
- Blob physics, floating elements, intro animations
- `whileTap` scale / rotate / translate — use `active:opacity-70`
- `whileHover` or `:hover` that changes width, height, margin, position or scale (rule A3) — stick to opacity / background / underline / outline
- Pulse / breathe loops on dots, panels, or atmospheric widgets
- Any keyframe named `shake`, `wobble`, `bounce`, `jiggle`, `float`, `pulse-scale` — hard banned

### SSR guidance

For build-time-static panels (data from synchronous imports like `buildMeta`, `blogData`, `projectsData`):

- **Import directly** — `import { BuildStats } from "./Decorations"`. Do NOT wrap in `React.lazy()`.
- **Do NOT wrap in `<Suspense fallback={null}>`** — the component is synchronous.
- Result: Astro SSRs the panel's content into the initial HTML response, no FOUC, no lazy chunk request.

For async-data panels (fetch `/api/*` or read `navigator.*` / `performance.*`):

- **Make the panel its own island** with `client:visible`, so it hydrates when it scrolls into view. Do not wrap it in `React.lazy()` or `Suspense`.
- Render the full frame on the server with no date- or data-dependent text, so hydration matches, and keep that height while loading and on failure.
- `React.lazy()` is only for UI opened on demand: the shortcuts dialog and the command palette.

Admin SPA: `/admin/*` uses a catch-all Astro route that mounts React manually via `<script>import "@/admin/mount"</script>`. Because there's no Astro `client:*` island on that page, the React-Refresh preamble is injected manually in `src/pages/admin/[...path].astro` under `{isDev && (<script type="module" is:inline …>)}`. Do not remove it — admin will go blank in dev otherwise.

### Design quality checklist

Before finalizing any UI output, verify:
- [ ] Feels like a real developer's site — not a generic AI portfolio
- [ ] No gradient backgrounds, no pill buttons, no shadows on flat panels
- [ ] No chromatic accent — emphasis only via weight and `--emphasis` white/black
- [ ] Numbered `SectionHeader` present on every major section
- [ ] Terminal output comes from real data or a real captured run; no invented tool output
- [ ] WCAG AA contrast on all functional text
- [ ] Reduced motion respected on all animations
- [ ] One decorative signature per viewport; no two decorative blocks adjacent (rule A11)
- [ ] Mobile layout is intentionally designed, not a collapsed desktop
- [ ] Press feedback via `active:opacity-70`, not `whileTap` scale/rotate
- [ ] Status dots, online indicators, traffic-light analogues: static — no pulse loops
- [ ] No hover or tap state that changes width, height, margin, position or scale (rule A3)
- [ ] If the widget has no real data source, it does not exist

---

## 10. Deleted Inventory

The following components were removed during the Swiss refactor and its follow-up passes. They are **not available for import** and must not be reconstructed:

| Component | Removed in | Reason |
|---|---|---|
| `TrafficLights` | `a0146f7` | macOS window theatre — replaced by flat hairline header |
| `UptimeStrip` | `e42eccc` → `a0146f7` | Fake uptime/load/tasks ticker |
| `CpuMonitor`, `MemoryPanel`, `DiskBars` | `6c11ea7` | Seeded-RNG fake system metrics |
| `MemoryGrid` | `6c11ea7` | Thin wrapper over `MemoryPanel` |
| `ProcessTable` | `6c11ea7` | Hardcoded process list + synth CPU/mem |
| `NetworkGraph` | `6c11ea7` | Scroll-velocity sparkline dressed as "network I/O" |
| `SystemBottomBar` | `6c11ea7` | Composite of three deleted widgets |
| `FastlaneDeploy` | `6c11ea7` | Fabricated CI lane output with invented test counts |
| `GitLog` (in `MobileTerminal/ci.tsx`) | `6c11ea7` | Hardcoded commit list |
| `LanguagePanel` | _dead-code purge_ | Exported but rendered nowhere; duplicated `OpenSourcePanel` surface |
| `ConnectionPanel` | _dead-code purge_ | Exported but rendered nowhere; browser-network sparkline |
| `VisitorContext` | redesign Phase 2 | Never imported; browser/device state panel |
| `activitySensor`, `activityStore` | redesign Phase 2 | Activity tracker store with no reader |
| `MacWindow`, `Accent` | redesign Phase 2 | Renamed to `OperatorPanel` and `Em`; no compat aliases |
| `TechTagHeatmap` | _dead-code purge_ | Exported but rendered nowhere |
| `ProjectPlatformMatrix` | _dead-code purge_ | Exported but rendered nowhere; project×platform matrix |
| `StackHeatmap` | _follow-up_ | Low-information dot-matrix — a 10×68 grid the reader can't parse at a glance |
| `AnimatedNumber` (+ `_animatedNumber.utils`) | Phase 12.4 | Count-up from 0; the static HTML showed 0 and count-ups are not a permitted motion class |
| `BlogStats` category bar chart and count summary | Phase 12.4 | A scaleX bar-grow animation outside rule A1, under an invented `wc -l` line; the tag filter stays |
| `BlogStatsPanel` | _editorial pass_ | Statistics about the site itself (post counts, minutes of reading) under a two-post blog: self-referential, and it emphasised how little was there |
| `Plate` (`plateArt`, `plateCaption`) | content pass | An 8x8 picture from the hash of the slug with a `<kind> · seed <slug>` caption: it repeated the platform and the name shown beside it |
| `$ ls projects` line on `/projects` | content pass | It repeated the page heading |

Real-data equivalents that cover every functional use-case:

| Need | Use |
|---|---|
| Recent commits | `RealGitLog` (GitHub API) |
| Repo inventory and stars | `OpenSourcePanel` (GitHub API) |
| Activity heatmap | `ActivityCalendar` (GitHub contributions) |
| Recent activity | `ActivitySparkline` (GitHub events) |
| Build metadata | `BuildStats` (from `buildMeta.ts`) |
| Latest post | `LatestPostPanel` (from `blogData`) |
| Latest release | `LatestReleasePanel` (GitHub API) |

If a new widget need appears and there is no real data source for it, **do not render a fake one** — leave the slot empty or add a real data source first.
