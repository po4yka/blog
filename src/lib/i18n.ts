// Lightweight i18n system for EN/RU site-wide translation.
// No framework needed -- just typed dictionaries and a lookup function.

export type Locale = "en" | "ru";
export const defaultLocale: Locale = "en";
export const locales: Locale[] = ["en", "ru"];

/** The first site language in a browser's language list, else English. ThemeScript.astro repeats this rule before paint. */
export function matchLocale(languages: readonly string[]): Locale {
  for (const tag of languages) {
    const base = tag.toLowerCase().split("-")[0];
    const match = locales.find((l) => l === base);
    if (match) return match;
  }
  return defaultLocale;
}

// --- Blog URL helpers ---

export function parsePostId(id: string): { lang: Locale; baseSlug: string } {
  const slash = id.indexOf("/");
  if (slash === -1) return { lang: "en", baseSlug: id };
  const prefix = id.slice(0, slash);
  const slug = id.slice(slash + 1);
  if (prefix === "en" || prefix === "ru") return { lang: prefix, baseSlug: slug };
  return { lang: "en", baseSlug: id };
}

export function blogUrl(locale: Locale, slug?: string): string {
  const base = locale === "ru" ? "/blog/ru" : "/blog";
  return slug ? `${base}/${slug}` : base;
}

// --- Translation dictionaries ---

const en = {
  // nav
  "nav.primary": "Primary",
  "nav.home": "home",
  "nav.projects": "projects",
  "nav.experience": "experience",
  "nav.blog": "blog",
  "nav.settings": "settings",
  "nav.online": "online",
  "nav.toggleMenu": "Toggle menu",
  "nav.switchTheme": "Switch theme",
  "nav.themeLabel": "Theme",

  // hero
  "hero.heading": "Nikita Pochaev -- AI Engineer & Senior Mobile Developer",
  "hero.name": "Nikita Pochaev",
  "hero.subtitle": "AI Engineer & Senior Android Developer",
  "hero.startingSession": "Starting session",
  "hero.detected": "detected",
  "hero.toolchainReady": "toolchain ready",
  "hero.initialized": "initialized",
  "hero.lastLogin": "Last login",
  "hero.infoName": "name",
  "hero.role": "AI Engineer & Senior Mobile Developer",
  "hero.infoHandle": "handle",
  "hero.infoCompany": "company",
  "hero.companyValue": "Garage IT",
  "hero.infoBase": "location",
  "hero.baseValue": "Tbilisi, Georgia \u00b7 UTC+4",
  "hero.infoStatus": "status",
  "hero.statusValue": "open to collaboration",
  "hero.intro": "I build apps with Kotlin Multiplatform, automate releases and work on an assistant for an investment platform.",
  "hero.ctaBlog": "Read the blog",
  "hero.ctaProjects": "Projects",

  // changelog
  "changelog.heading": "Changelog",
  "changelog.description": "Release notes for this site, generated from the commit history. One release per day that shipped something visible.",
  "architecture.heading": "How this site runs",
  "architecture.description": "Every box and line maps to code in the repository. There are no latency or uptime numbers, because the site has no source for them.",
  "architecture.static": "Page: a prerendered HTML file from the static assets in .cloudflare/output. No Worker code runs.",
  "architecture.api": "GitHub data: a server route under /api/github/* checks caches.default first and calls api.github.com only on a miss. CACHE_TTL_S is 300 to 1800 s per route (commits.ts: 600).",
  "architecture.admin": "Admin: /admin/* is the React SPA; its /api/admin/* calls pass withAdmin() (origin, session, capability) and read and write D1 through env.DB.",
  "architecture.scrollHint": "Scroll sideways to see the whole diagram",
  "architecture.diagramLabel": "Diagram: browser, Cloudflare edge with static assets, the Worker, caches.default, api.github.com and D1",
  "changelog.latest": "latest",
  "changelog.build": "build",
  "changelog.filter": "Filter by change type",
  "changelog.all": "all",
  "changelog.shown": "entries shown",

  // about
  "about.heading": "About",
  "about.p1": "I started on Android at VK, on VK Clips, a short-form video product inside the VK super-app. Since November 2022 I have worked at Garage IT on a retail investment platform that runs in 3 regulated markets. I owned its CI/CD and release pipeline, replaced the Ruby CI with Kotlin tooling, and split a 1,500-line Activity into a plugin architecture.",
  "about.p2": "In April 2026 I took on Copilot, a multi-agent assistant for the same platform. I own its agent architecture and the self-hosted LLM infrastructure under it: LangGraph, Temporal and vLLM, mostly in Python, next to the Kotlin I still write.",

  // links (home section)
  "links.heading": "Contact and profiles",

  // projects (home section)
  "projects.heading": "Selected Projects",
  "projects.featured": "featured",
  "projects.viewAll": "All projects →",
  "projects.viewAllLabel": "View all projects",

  // experience (home section)
  "experience.heading": "Experience",
  "experience.viewAll": "Full work history →",
  "experience.viewAllLabel": "View all experience",

  // blog preview (home section)
  "blogPreview.heading": "Latest Posts",
  "blogPreview.new": "new",
  "blogPreview.viewAll": "All posts →",
  "blogPreview.viewAllLabel": "View all blog posts",

  // links
  "links.opensNewWindow": "opens in new window",

  // blog list
  "blog.all": "All",
  "blog.filterByCategory": "Filter by category",
  "blog.publishedPosts": "published posts \u2014 more queued",
  "blog.noPosts": "no posts found",
  "blog.postsTitle": "posts",
  "blog.featured": "featured",

  // blog post
  "blogPost.allPosts": "All posts",
  "blogPost.min": "min",
  "blogPost.author": "author",
  "blogPost.date": "date",
  "blogPost.category": "category",
  "blogPost.copyLink": "Copy link",
  "blogPost.copyMarkdown": "Copy as Markdown",
  "blogPost.copyMarkdownFail": "Copy failed",
  "blogPost.copyCode": "Copy code",
  "blogPost.copied": "Copied",
  "blogPost.scrollToTop": "Scroll to top",
  "blogPost.resumeAt": "resume reading at",
  "blogPost.alsoAs": "also available as",
  "blogPost.cover": "cover",
  "blogPost.resumeDismiss": "Start from the top instead",
  "blogPost.updated": "Updated",
  "blogPost.authorRole": "AI Engineer \u00b7 Senior Mobile Developer",
  "blogPost.tags": "Tags",
  "blogPost.filteredBy": "filtered by",
  "blogPost.clearFilter": "Clear filter",
  "blogPost.related": "RELATED",
  "blogPost.previous": "PREVIOUS",
  "blogPost.next": "NEXT",
  "blogPost.toc": "CONTENTS",
  "blogPost.coverSections": "Sections on the cover",
  "blogPost.tocOpen": "Contents",
  "blogPost.tocClose": "Close contents",
  "blogPost.imageLightbox.dialogLabel": "Image viewer",
  "blogPost.imageLightbox.openImage": "Open image",
  "blogPost.imageLightbox.close": "Close",
  "blogPost.imageLightbox.previous": "Previous image",
  "blogPost.imageLightbox.next": "Next image",
  "blogPost.imageLightbox.thumbnailsLabel": "Figures",
  "blogPost.imageLightbox.goToFigure": "Go to figure",
  "blogPost.imageLightbox.toggleZoom": "Toggle zoom",

  // settings
  "settings.heading": "Settings",
  "settings.storedLocally": "Saved in this browser",
  "settings.theme": "theme",
  "settings.dark": "dark",
  "settings.light": "light",
  "hero.fieldResume": "resume field",
  "hero.fieldCaption": "FIELD: {weeks} weeks of commits to po4yka/blog, built {hash}",
  "hero.fieldNoData": "FIELD: no data",
  "hero.fieldPause": "pause field",
  "footer.label": "Site footer",
  "footer.changelog": "Changelog",
  "footer.architecture": "Architecture",
  "footer.privacy": "Privacy",
  "footer.terminalPlaceholder": "type a command",
  "activity.contributions": "GitHub contributions",
  "activity.less": "less",
  "activity.more": "more",
  "activity.loading": "Loading",
  "activity.unavailable": "Activity unavailable",
  "activity.daysActive": "days active",
  "activity.peak": "peak",
  "activity.avg": "avg",
  "activity.last": "last",
  "activity.today": "today",
  "activity.perDay": "/d",
  "activity.ago": "ago",
  "activity.unitMin": "m",
  "activity.unitHour": "h",
  "activity.unitDay": "d",
  "activity.calendarLabel": "Activity calendar, last {n} weeks. Arrow keys read one day at a time.",
  "activity.calendarCaption": "GitHub contributions per day, last {n} weeks",
  "activity.weekOf": "Week of",
  "activity.sparkLabel": "Public GitHub events, last {n} days. Arrow keys read one day at a time.",
  "activity.sparkCaption": "Public GitHub events per day, last {n} days",
  "activity.day": "Day",
  "activity.events": "Events",
  "hero.buildLabel": "BUILD",
  "hero.buildDeploy": "Deploy",
  "hero.buildCommit": "Commit",
  "hero.buildContent": "Content",
  "hero.latestPostLabel": "LATEST POST",
  "hero.latestPostRead": "READ",
  "release.label": "RELEASES",
  "release.loading": "LOADING",
  "release.none": "NO RELEASE",
  "release.unavailable": "RELEASES UNAVAILABLE",
  "release.open": "OPEN",
  "release.repo": "repo",
  "release.tag": "tag",
  "release.name": "name",
  "projects.repoListUnavailable": "repository list unavailable",
  "projects.unknownLanguage": "Unknown",
  "terminal.copyHash": "copy hash",
  "terminal.hashCopied": "copied!",
  "terminal.commitFeedUnavailable": "commit feed unavailable",
  "blog.heading": "Posts",
  "blog.tags": "Tags",
  "blogPost.copyShort": "copy",
  "blogPost.copiedShort": "copied",
  "blogPost.postNav": "Post navigation",
  "projects.pageHeading": "Projects",
  "projects.prerelease": "pre",
  "terminal.systemLog": "System log",
  "terminal.copyCommand": "click to copy command",
  "terminal.copied": "Command copied",
  "privacy.heading": "Privacy",
  "privacy.lastUpdated": "last updated: 2026-06",
  "privacy.sections": "5 sections",
  "settings.system": "system",
  "settings.motion": "motion",
  "settings.motionFull": "full",
  "settings.motionReduced": "reduced",
  "settings.themeDesc": "controls color scheme. system follows your OS preference",
  "settings.motionDesc": "controls animation intensity. reduced minimizes transitions across the site",
  "settings.fontSizeDesc": "adjusts base text size for readability",
  "settings.languageDesc": "sets the interface and content language. follows your browser until you choose",
  "settings.fontSize": "font_size",
  "settings.compact": "compact",
  "settings.default": "default",
  "settings.large": "large",
  "settings.language": "language",
  "settings.shortcuts": "shortcuts",
  "settings.shortcutsDesc": "enables single-key navigation shortcuts (j, k, g, t, ?)",
  "settings.shortcutsOn": "enabled",
  "settings.shortcutsOff": "disabled",
  "settings.resetDefaults": "Reset preferences",
  "settings.defaultsRestored": "defaults restored",

  // 404
  "notFound.goHome": "Go home",
  "notFound.windowTitle": "error \u2014 404",
  "notFound.error": "Route not found \u2014 no matching endpoint for this path",
  "notFound.info": "Try navigating to a known route or return home",
  "notFound.pageNotFound": "Page not found",
  "notFound.goBack": "\u2190 cd ~",
  "notFound.requested": "Requested",
  "notFound.errorLabel": "Error",
  "notFound.closest": "Closest match",
  "notFound.pages": "Pages",
  "notFound.posts": "Posts",
  "notFound.projects": "Projects",

  // keyboard shortcuts
  "shortcuts.title": "Keyboard Shortcuts",
  "shortcuts.navigation": "Navigation",
  "shortcuts.goHome": "Go to home",
  "shortcuts.goProjects": "Go to projects",
  "shortcuts.goExperience": "Go to experience",
  "shortcuts.goBlog": "Go to blog",
  "shortcuts.goSettings": "Go to settings",
  "shortcuts.sections": "Sections",
  "shortcuts.nextSection": "Next section",
  "shortcuts.prevSection": "Previous section",
  "shortcuts.utilities": "Utilities",
  "shortcuts.cycleTheme": "Cycle theme",
  "shortcuts.focusTerminal": "Focus terminal",
  "shortcuts.toggleHelp": "Toggle this help",
  "shortcuts.closeBlur": "Close / blur",
  "shortcuts.pressToClose": "Press ? to close",

  // command palette
  "nav.palette": "Command palette",
  "nav.paletteShort": "palette",
  "palette.placeholder": "Type a command or search",
  "palette.inputLabel": "Search pages, posts, projects, and actions",
  "palette.pages": "Pages",
  "palette.posts": "Posts",
  "palette.projects": "Projects",
  "palette.actions": "Actions",
  "palette.sections": "Sections",
  "palette.noMatches": "No matches",
  "palette.results": "Results",
  "palette.words": "words",
  "palette.theme": "Theme",
  "palette.language": "Language",
  "palette.copyEmail": "Copy email address",
  "palette.hint": "\u2318K / Ctrl K: command palette \u00b7 / : shell",
  "shortcuts.palette": "Command palette",

  // footer
  "footer.shellHelp": "interactive shell — try: help, ls posts/, cat ratatoskr, open blog, neofetch",
  "footer.terminalInputLabel": "Terminal command input",
  "footer.copyright": "Nikita Pochaev",

  // experience page
  "experiencePage.comingSoon": "coming soon",

  // projects page
  "projectsPage.entries": "entries",
  "projectsPage.indexLabel": "Project index",

  // language switcher
  "lang.switchTo": "Switch language",
  "lang.en": "EN",
  "lang.ru": "RU",
  "lang.noTranslation": "This post is not yet available in Russian",
  "lang.viewOriginal": "View original",

  // meta
  "meta.title": "Nikita Pochaev \u2014 AI Engineer & Senior Mobile Developer",
  "meta.description": "AI Engineer & Senior Mobile Developer at Garage IT. Works on Android apps, their CI/CD tooling, and multi-agent LLM systems.",

  // layout
  "layout.skipToContent": "Skip to main content",
} as const;

type TranslationKeys = Record<keyof typeof en, string>;

const ru: TranslationKeys = {
  // nav
  "nav.primary": "\u041e\u0441\u043d\u043e\u0432\u043d\u0430\u044f \u043d\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u044f",
  "nav.home": "\u0433\u043b\u0430\u0432\u043d\u0430\u044f",
  "nav.projects": "\u043f\u0440\u043e\u0435\u043a\u0442\u044b",
  "nav.experience": "\u043e\u043f\u044b\u0442",
  "nav.blog": "\u0431\u043b\u043e\u0433",
  "nav.settings": "\u043d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438",
  "nav.online": "\u043e\u043d\u043b\u0430\u0439\u043d",
  "nav.toggleMenu": "\u041e\u0442\u043a\u0440\u044b\u0442\u044c \u043c\u0435\u043d\u044e",
  "nav.switchTheme": "\u0421\u043c\u0435\u043d\u0438\u0442\u044c \u0442\u0435\u043c\u0443",
  "nav.themeLabel": "\u0422\u0435\u043c\u0430",

  // hero
  "hero.heading": "\u041d\u0438\u043a\u0438\u0442\u0430 \u041f\u043e\u0447\u0430\u0435\u0432 -- AI-\u0438\u043d\u0436\u0435\u043d\u0435\u0440 \u0438 Senior Mobile Developer",
  "hero.name": "\u041d\u0438\u043a\u0438\u0442\u0430 \u041f\u043e\u0447\u0430\u0435\u0432",
  "hero.subtitle": "Инженер по ИИ и старший Android-разработчик",
  "hero.startingSession": "\u0417\u0430\u043f\u0443\u0441\u043a \u0441\u0435\u0441\u0441\u0438\u0438",
  "hero.detected": "\u043e\u0431\u043d\u0430\u0440\u0443\u0436\u0435\u043d",
  "hero.toolchainReady": "\u0438\u043d\u0441\u0442\u0440\u0443\u043c\u0435\u043d\u0442\u044b \u0433\u043e\u0442\u043e\u0432\u044b",
  "hero.initialized": "\u0438\u043d\u0438\u0446\u0438\u0430\u043b\u0438\u0437\u0438\u0440\u043e\u0432\u0430\u043d\u043e",
  "hero.lastLogin": "\u041f\u043e\u0441\u043b\u0435\u0434\u043d\u0438\u0439 \u0432\u0445\u043e\u0434",
  "hero.infoName": "\u0438\u043c\u044f",
  "hero.role": "AI-\u0438\u043d\u0436\u0435\u043d\u0435\u0440 \u0438 Senior Mobile Developer",
  "hero.infoHandle": "\u043d\u0438\u043a",
  "hero.infoCompany": "\u043a\u043e\u043c\u043f\u0430\u043d\u0438\u044f",
  "hero.companyValue": "Garage IT",
  "hero.infoBase": "\u0433\u043e\u0440\u043e\u0434",
  "hero.baseValue": "\u0422\u0431\u0438\u043b\u0438\u0441\u0438, \u0413\u0440\u0443\u0437\u0438\u044f \u00b7 UTC+4",
  "hero.infoStatus": "\u0441\u0442\u0430\u0442\u0443\u0441",
  "hero.statusValue": "\u043e\u0442\u043a\u0440\u044b\u0442 \u043a \u0441\u043e\u0442\u0440\u0443\u0434\u043d\u0438\u0447\u0435\u0441\u0442\u0432\u0443",
  "hero.intro": "Делаю приложения на Kotlin Multiplatform, автоматизирую релизы и разрабатываю ассистента для инвестиционной платформы.",
  "hero.ctaBlog": "\u0427\u0438\u0442\u0430\u0442\u044c \u0431\u043b\u043e\u0433",
  "hero.ctaProjects": "\u041f\u0440\u043e\u0435\u043a\u0442\u044b",

  // changelog
  "changelog.heading": "\u0418\u0437\u043c\u0435\u043d\u0435\u043d\u0438\u044f",
  "changelog.description": "\u0417\u0430\u043c\u0435\u0442\u043a\u0438 \u043e \u0432\u044b\u043f\u0443\u0441\u043a\u0430\u0445 \u044d\u0442\u043e\u0433\u043e \u0441\u0430\u0439\u0442\u0430, \u0441\u043e\u0431\u0440\u0430\u043d\u043d\u044b\u0435 \u0438\u0437 \u0438\u0441\u0442\u043e\u0440\u0438\u0438 \u043a\u043e\u043c\u043c\u0438\u0442\u043e\u0432. \u041e\u0434\u0438\u043d \u0432\u044b\u043f\u0443\u0441\u043a \u043d\u0430 \u043a\u0430\u0436\u0434\u044b\u0439 \u0434\u0435\u043d\u044c, \u043a\u043e\u0433\u0434\u0430 \u0432\u044b\u0448\u043b\u043e \u0447\u0442\u043e-\u0442\u043e \u0437\u0430\u043c\u0435\u0442\u043d\u043e\u0435.",
  "architecture.heading": "\u041a\u0430\u043a \u0440\u0430\u0431\u043e\u0442\u0430\u0435\u0442 \u0441\u0430\u0439\u0442",
  "architecture.description": "\u041a\u0430\u0436\u0434\u044b\u0439 \u0431\u043b\u043e\u043a \u0438 \u043a\u0430\u0436\u0434\u0430\u044f \u043b\u0438\u043d\u0438\u044f \u0441\u043e\u043e\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0443\u044e\u0442 \u043a\u043e\u0434\u0443 \u0432 \u0440\u0435\u043f\u043e\u0437\u0438\u0442\u043e\u0440\u0438\u0438. \u0426\u0438\u0444\u0440 \u0437\u0430\u0434\u0435\u0440\u0436\u043a\u0438 \u0438 \u0430\u043f\u0442\u0430\u0439\u043c\u0430 \u043d\u0435\u0442: \u0443 \u0441\u0430\u0439\u0442\u0430 \u043d\u0435\u0442 \u0434\u043b\u044f \u043d\u0438\u0445 \u0438\u0441\u0442\u043e\u0447\u043d\u0438\u043a\u0430.",
  "architecture.static": "\u0421\u0442\u0440\u0430\u043d\u0438\u0446\u0430: \u0433\u043e\u0442\u043e\u0432\u044b\u0439 HTML-\u0444\u0430\u0439\u043b \u0438\u0437 \u0441\u0442\u0430\u0442\u0438\u0447\u0435\u0441\u043a\u0438\u0445 \u0440\u0435\u0441\u0443\u0440\u0441\u043e\u0432 .cloudflare/output. \u041a\u043e\u0434 Worker \u043d\u0435 \u0432\u044b\u043f\u043e\u043b\u043d\u044f\u0435\u0442\u0441\u044f.",
  "architecture.api": "\u0414\u0430\u043d\u043d\u044b\u0435 GitHub: \u0441\u0435\u0440\u0432\u0435\u0440\u043d\u044b\u0439 \u043c\u0430\u0440\u0448\u0440\u0443\u0442 /api/github/* \u0441\u043d\u0430\u0447\u0430\u043b\u0430 \u043f\u0440\u043e\u0432\u0435\u0440\u044f\u0435\u0442 caches.default \u0438 \u043e\u0431\u0440\u0430\u0449\u0430\u0435\u0442\u0441\u044f \u043a api.github.com \u0442\u043e\u043b\u044c\u043a\u043e \u043f\u0440\u0438 \u043f\u0440\u043e\u043c\u0430\u0445\u0435. CACHE_TTL_S \u2014 \u043e\u0442 300 \u0434\u043e 1800 \u0441 \u043d\u0430 \u043c\u0430\u0440\u0448\u0440\u0443\u0442 (commits.ts: 600).",
  "architecture.admin": "\u0410\u0434\u043c\u0438\u043d\u043a\u0430: /admin/* \u2014 React SPA; \u0435\u0451 \u0437\u0430\u043f\u0440\u043e\u0441\u044b /api/admin/* \u043f\u0440\u043e\u0445\u043e\u0434\u044f\u0442 withAdmin() (origin, \u0441\u0435\u0441\u0441\u0438\u044f, \u043f\u0440\u0430\u0432\u0430) \u0438 \u0447\u0438\u0442\u0430\u044e\u0442 \u0438 \u043f\u0438\u0448\u0443\u0442 D1 \u0447\u0435\u0440\u0435\u0437 env.DB.",
  "architecture.scrollHint": "\u041f\u0440\u043e\u043a\u0440\u0443\u0442\u0438\u0442\u0435 \u0432\u0431\u043e\u043a, \u0447\u0442\u043e\u0431\u044b \u0443\u0432\u0438\u0434\u0435\u0442\u044c \u0432\u0441\u044e \u0441\u0445\u0435\u043c\u0443",
  "architecture.diagramLabel": "\u0421\u0445\u0435\u043c\u0430: \u0431\u0440\u0430\u0443\u0437\u0435\u0440, edge Cloudflare \u0441\u043e \u0441\u0442\u0430\u0442\u0438\u0447\u0435\u0441\u043a\u0438\u043c\u0438 \u0444\u0430\u0439\u043b\u0430\u043c\u0438, Worker, caches.default, api.github.com \u0438 D1",
  "changelog.latest": "\u043f\u043e\u0441\u043b\u0435\u0434\u043d\u0438\u0439",
  "changelog.build": "\u0441\u0431\u043e\u0440\u043a\u0430",
  "changelog.filter": "\u0424\u0438\u043b\u044c\u0442\u0440 \u043f\u043e \u0442\u0438\u043f\u0443 \u0438\u0437\u043c\u0435\u043d\u0435\u043d\u0438\u044f",
  "changelog.all": "\u0432\u0441\u0435",
  "changelog.shown": "\u043f\u043e\u043a\u0430\u0437\u0430\u043d\u043e \u0437\u0430\u043f\u0438\u0441\u0435\u0439",

  // about
  "about.heading": "\u041e\u0431\u043e \u043c\u043d\u0435",
  "about.p1": "\u041d\u0430\u0447\u0438\u043d\u0430\u043b \u0441 Android \u0432 VK \u2014 \u0432 \u041a\u043b\u0438\u043f\u0430\u0445, \u043a\u043e\u0440\u043e\u0442\u043a\u0438\u0445 \u0432\u0438\u0434\u0435\u043e \u0432\u043d\u0443\u0442\u0440\u0438 \u0441\u0443\u043f\u0435\u0440\u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u044f. \u0421 \u043d\u043e\u044f\u0431\u0440\u044f 2022 \u0433\u043e\u0434\u0430 \u0440\u0430\u0431\u043e\u0442\u0430\u044e \u0432 Garage IT \u043d\u0430\u0434 \u0440\u043e\u0437\u043d\u0438\u0447\u043d\u043e\u0439 \u0438\u043d\u0432\u0435\u0441\u0442\u0438\u0446\u0438\u043e\u043d\u043d\u043e\u0439 \u043f\u043b\u0430\u0442\u0444\u043e\u0440\u043c\u043e\u0439, \u043a\u043e\u0442\u043e\u0440\u0430\u044f \u0440\u0430\u0431\u043e\u0442\u0430\u0435\u0442 \u043d\u0430 3 \u0440\u0435\u0433\u0443\u043b\u0438\u0440\u0443\u0435\u043c\u044b\u0445 \u0440\u044b\u043d\u043a\u0430\u0445. \u041e\u0442\u0432\u0435\u0447\u0430\u043b \u0437\u0430 CI/CD \u0438 \u0440\u0435\u043b\u0438\u0437\u043d\u044b\u0439 \u043f\u0430\u0439\u043f\u043b\u0430\u0439\u043d, \u0437\u0430\u043c\u0435\u043d\u0438\u043b CI \u043d\u0430 Ruby \u0438\u043d\u0441\u0442\u0440\u0443\u043c\u0435\u043d\u0442\u0430\u043c\u0438 \u043d\u0430 Kotlin \u0438 \u0440\u0430\u0437\u043e\u0431\u0440\u0430\u043b Activity \u043d\u0430 1 500 \u0441\u0442\u0440\u043e\u043a \u0432 \u043f\u043b\u0430\u0433\u0438\u043d\u043d\u0443\u044e \u0430\u0440\u0445\u0438\u0442\u0435\u043a\u0442\u0443\u0440\u0443.",
  "about.p2": "\u0421 \u0430\u043f\u0440\u0435\u043b\u044f 2026 \u0433\u043e\u0434\u0430 \u0434\u0435\u043b\u0430\u044e \u0442\u0430\u043c Copilot \u2014 \u043c\u0443\u043b\u044c\u0442\u0438\u0430\u0433\u0435\u043d\u0442\u043d\u043e\u0433\u043e \u0430\u0441\u0441\u0438\u0441\u0442\u0435\u043d\u0442\u0430 \u0434\u043b\u044f \u0442\u043e\u0439 \u0436\u0435 \u043f\u043b\u0430\u0442\u0444\u043e\u0440\u043c\u044b. \u041d\u0430 \u043c\u043d\u0435 \u0430\u0440\u0445\u0438\u0442\u0435\u043a\u0442\u0443\u0440\u0430 \u0430\u0433\u0435\u043d\u0442\u043e\u0432 \u0438 self-hosted LLM-\u0438\u043d\u0444\u0440\u0430\u0441\u0442\u0440\u0443\u043a\u0442\u0443\u0440\u0430 \u043f\u043e\u0434 \u043d\u0438\u043c\u0438: LangGraph, Temporal \u0438 vLLM, \u0432 \u043e\u0441\u043d\u043e\u0432\u043d\u043e\u043c \u043d\u0430 Python, \u0440\u044f\u0434\u043e\u043c \u0441 Kotlin, \u043d\u0430 \u043a\u043e\u0442\u043e\u0440\u043e\u043c \u043f\u0438\u0448\u0443 \u043f\u043e-\u043f\u0440\u0435\u0436\u043d\u0435\u043c\u0443.",

  // links (home section)
  "links.heading": "\u041a\u043e\u043d\u0442\u0430\u043a\u0442\u044b \u0438 \u043f\u0440\u043e\u0444\u0438\u043b\u0438",

  // projects (home section)
  "projects.heading": "\u0418\u0437\u0431\u0440\u0430\u043d\u043d\u044b\u0435 \u043f\u0440\u043e\u0435\u043a\u0442\u044b",
  "projects.featured": "\u0438\u0437\u0431\u0440\u0430\u043d\u043d\u043e\u0435",
  "projects.viewAll": "Все проекты →",
  "projects.viewAllLabel": "\u0421\u043c\u043e\u0442\u0440\u0435\u0442\u044c \u0432\u0441\u0435 \u043f\u0440\u043e\u0435\u043a\u0442\u044b",

  // experience (home section)
  "experience.heading": "\u041e\u043f\u044b\u0442",
  "experience.viewAll": "Весь опыт работы →",
  "experience.viewAllLabel": "\u0421\u043c\u043e\u0442\u0440\u0435\u0442\u044c \u0432\u0435\u0441\u044c \u043e\u043f\u044b\u0442",

  // blog preview (home section)
  "blogPreview.heading": "\u041f\u043e\u0441\u043b\u0435\u0434\u043d\u0438\u0435 \u043f\u043e\u0441\u0442\u044b",
  "blogPreview.new": "\u043d\u043e\u0432\u043e\u0435",
  "blogPreview.viewAll": "Все статьи →",
  "blogPreview.viewAllLabel": "\u0421\u043c\u043e\u0442\u0440\u0435\u0442\u044c \u0432\u0441\u0435 \u043f\u043e\u0441\u0442\u044b",

  // links
  "links.opensNewWindow": "\u043e\u0442\u043a\u0440\u043e\u0435\u0442\u0441\u044f \u0432 \u043d\u043e\u0432\u043e\u043c \u043e\u043a\u043d\u0435",

  // blog list
  "blog.all": "\u0412\u0441\u0435",
  "blog.filterByCategory": "\u0424\u0438\u043b\u044c\u0442\u0440 \u043f\u043e \u043a\u0430\u0442\u0435\u0433\u043e\u0440\u0438\u0438",
  "blog.publishedPosts": "\u043e\u043f\u0443\u0431\u043b\u0438\u043a\u043e\u0432\u0430\u043d\u043d\u044b\u0445 \u043f\u043e\u0441\u0442\u043e\u0432 \u2014 \u0435\u0449\u0435 \u0432 \u043e\u0447\u0435\u0440\u0435\u0434\u0438",
  "blog.noPosts": "\u043f\u043e\u0441\u0442\u044b \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d\u044b",
  "blog.postsTitle": "\u043f\u043e\u0441\u0442\u044b",
  "blog.featured": "\u0438\u0437\u0431\u0440\u0430\u043d\u043d\u043e\u0435",

  // blog post
  "blogPost.allPosts": "\u0412\u0441\u0435 \u043f\u043e\u0441\u0442\u044b",
  "blogPost.min": "\u043c\u0438\u043d",
  "blogPost.author": "\u0430\u0432\u0442\u043e\u0440",
  "blogPost.date": "\u0434\u0430\u0442\u0430",
  "blogPost.category": "\u043a\u0430\u0442\u0435\u0433\u043e\u0440\u0438\u044f",
  "blogPost.copyLink": "\u041a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u0442\u044c \u0441\u0441\u044b\u043b\u043a\u0443",
  "blogPost.copyMarkdown": "\u041a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u0442\u044c \u043a\u0430\u043a Markdown",
  "blogPost.copyMarkdownFail": "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0441\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u0442\u044c",
  "blogPost.copyCode": "\u041a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u0442\u044c \u043a\u043e\u0434",
  "blogPost.copied": "\u0421\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u043d\u043e",
  "blogPost.scrollToTop": "\u041d\u0430\u0432\u0435\u0440\u0445",
  "blogPost.resumeAt": "\u043f\u0440\u043e\u0434\u043e\u043b\u0436\u0438\u0442\u044c \u0447\u0442\u0435\u043d\u0438\u0435 \u0441",
  "blogPost.alsoAs": "\u0442\u0430\u043a\u0436\u0435 \u0434\u043e\u0441\u0442\u0443\u043f\u043d\u043e \u043a\u0430\u043a",
  "blogPost.cover": "\u043e\u0431\u043b\u043e\u0436\u043a\u0430",
  "blogPost.resumeDismiss": "\u0427\u0438\u0442\u0430\u0442\u044c \u0441 \u043d\u0430\u0447\u0430\u043b\u0430",
  "blogPost.updated": "\u041e\u0431\u043d\u043e\u0432\u043b\u0435\u043d\u043e",
  "blogPost.authorRole": "AI-\u0438\u043d\u0436\u0435\u043d\u0435\u0440 \u00b7 Senior-\u0440\u0430\u0437\u0440\u0430\u0431\u043e\u0442\u0447\u0438\u043a \u043c\u043e\u0431\u0438\u043b\u044c\u043d\u044b\u0445 \u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u0439",
  "blogPost.tags": "\u0422\u0435\u0433\u0438",
  "blogPost.filteredBy": "\u0444\u0438\u043b\u044c\u0442\u0440",
  "blogPost.clearFilter": "\u0421\u0431\u0440\u043e\u0441\u0438\u0442\u044c \u0444\u0438\u043b\u044c\u0442\u0440",
  "blogPost.related": "\u041f\u041e\u0425\u041e\u0416\u0415\u0415",
  "blogPost.previous": "\u041f\u0420\u0415\u0414\u042b\u0414\u0423\u0429\u0415\u0415",
  "blogPost.next": "\u0421\u041b\u0415\u0414\u0423\u042e\u0429\u0415\u0415",
  "blogPost.toc": "\u0421\u041e\u0414\u0415\u0420\u0416\u0410\u041d\u0418\u0415",
  "blogPost.coverSections": "Разделы на обложке",
  "blogPost.tocOpen": "\u0421\u043e\u0434\u0435\u0440\u0436\u0430\u043d\u0438\u0435",
  "blogPost.tocClose": "\u0417\u0430\u043a\u0440\u044b\u0442\u044c \u0441\u043e\u0434\u0435\u0440\u0436\u0430\u043d\u0438\u0435",
  "blogPost.imageLightbox.dialogLabel": "\u041f\u0440\u043e\u0441\u043c\u043e\u0442\u0440 \u0438\u0437\u043e\u0431\u0440\u0430\u0436\u0435\u043d\u0438\u044f",
  "blogPost.imageLightbox.openImage": "\u041e\u0442\u043a\u0440\u044b\u0442\u044c \u0438\u0437\u043e\u0431\u0440\u0430\u0436\u0435\u043d\u0438\u0435",
  "blogPost.imageLightbox.close": "\u0417\u0430\u043a\u0440\u044b\u0442\u044c",
  "blogPost.imageLightbox.previous": "\u041f\u0440\u0435\u0434\u044b\u0434\u0443\u0449\u0435\u0435 \u0438\u0437\u043e\u0431\u0440\u0430\u0436\u0435\u043d\u0438\u0435",
  "blogPost.imageLightbox.next": "\u0421\u043b\u0435\u0434\u0443\u044e\u0449\u0435\u0435 \u0438\u0437\u043e\u0431\u0440\u0430\u0436\u0435\u043d\u0438\u0435",
  "blogPost.imageLightbox.thumbnailsLabel": "\u0420\u0438\u0441\u0443\u043d\u043a\u0438",
  "blogPost.imageLightbox.goToFigure": "\u041f\u0435\u0440\u0435\u0439\u0442\u0438 \u043a \u0440\u0438\u0441\u0443\u043d\u043a\u0443",
  "blogPost.imageLightbox.toggleZoom": "\u041f\u0435\u0440\u0435\u043a\u043b\u044e\u0447\u0438\u0442\u044c \u043c\u0430\u0441\u0448\u0442\u0430\u0431",

  // settings
  "settings.heading": "\u041d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438",
  "settings.storedLocally": "Хранятся в этом браузере",
  "settings.theme": "\u0442\u0435\u043c\u0430",
  "settings.dark": "\u0442\u0435\u043c\u043d\u0430\u044f",
  "settings.light": "\u0441\u0432\u0435\u0442\u043b\u0430\u044f",
  "hero.fieldResume": "\u043f\u0440\u043e\u0434\u043e\u043b\u0436\u0438\u0442\u044c \u043f\u043e\u043b\u0435",
  "hero.fieldCaption": "\u041f\u041e\u041b\u0415: {weeks} \u043d\u0435\u0434\u0435\u043b\u044c \u043a\u043e\u043c\u043c\u0438\u0442\u043e\u0432 \u0432 po4yka/blog, \u0441\u0431\u043e\u0440\u043a\u0430 {hash}",
  "hero.fieldNoData": "\u041f\u041e\u041b\u0415: \u043d\u0435\u0442 \u0434\u0430\u043d\u043d\u044b\u0445",
  "hero.fieldPause": "\u043f\u0430\u0443\u0437\u0430 \u043f\u043e\u043b\u044f",
  "footer.label": "\u041f\u043e\u0434\u0432\u0430\u043b \u0441\u0430\u0439\u0442\u0430",
  "footer.changelog": "\u0418\u0441\u0442\u043e\u0440\u0438\u044f \u0438\u0437\u043c\u0435\u043d\u0435\u043d\u0438\u0439",
  "footer.architecture": "\u0410\u0440\u0445\u0438\u0442\u0435\u043a\u0442\u0443\u0440\u0430",
  "footer.privacy": "\u041a\u043e\u043d\u0444\u0438\u0434\u0435\u043d\u0446\u0438\u0430\u043b\u044c\u043d\u043e\u0441\u0442\u044c",
  "footer.terminalPlaceholder": "\u0432\u0432\u0435\u0434\u0438\u0442\u0435 \u043a\u043e\u043c\u0430\u043d\u0434\u0443",
  "activity.contributions": "\u0432\u043a\u043b\u0430\u0434 \u0432 GitHub",
  "activity.less": "\u043c\u0435\u043d\u044c\u0448\u0435",
  "activity.more": "\u0431\u043e\u043b\u044c\u0448\u0435",
  "activity.loading": "\u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430",
  "activity.unavailable": "\u0410\u043a\u0442\u0438\u0432\u043d\u043e\u0441\u0442\u044c \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u043d\u0430",
  "activity.daysActive": "\u0430\u043a\u0442\u0438\u0432\u043d\u044b\u0445 \u0434\u043d\u0435\u0439",
  "activity.peak": "\u043f\u0438\u043a",
  "activity.avg": "\u0441\u0440.",
  "activity.last": "\u043e\u0431\u043d\u043e\u0432\u043b\u0435\u043d\u043e",
  "activity.today": "\u0441\u0435\u0433\u043e\u0434\u043d\u044f",
  "activity.perDay": "/\u0434",
  "activity.ago": "\u043d\u0430\u0437\u0430\u0434",
  "activity.unitMin": "\u043c",
  "activity.unitHour": "\u0447",
  "activity.unitDay": "\u0434",
  "activity.calendarLabel": "\u041a\u0430\u043b\u0435\u043d\u0434\u0430\u0440\u044c \u0430\u043a\u0442\u0438\u0432\u043d\u043e\u0441\u0442\u0438 \u0437\u0430 \u043f\u043e\u0441\u043b\u0435\u0434\u043d\u0438\u0435 {n} \u043d\u0435\u0434\u0435\u043b\u044c. \u0421\u0442\u0440\u0435\u043b\u043a\u0438 \u0447\u0438\u0442\u0430\u044e\u0442 \u043f\u043e \u043e\u0434\u043d\u043e\u043c\u0443 \u0434\u043d\u044e.",
  "activity.calendarCaption": "\u0412\u043a\u043b\u0430\u0434 \u0432 GitHub \u043f\u043e \u0434\u043d\u044f\u043c \u0437\u0430 \u043f\u043e\u0441\u043b\u0435\u0434\u043d\u0438\u0435 {n} \u043d\u0435\u0434\u0435\u043b\u044c",
  "activity.weekOf": "\u041d\u0435\u0434\u0435\u043b\u044f \u0441",
  "activity.sparkLabel": "\u041f\u0443\u0431\u043b\u0438\u0447\u043d\u044b\u0435 \u0441\u043e\u0431\u044b\u0442\u0438\u044f GitHub \u0437\u0430 \u043f\u043e\u0441\u043b\u0435\u0434\u043d\u0438\u0435 {n} \u0434\u043d\u0435\u0439. \u0421\u0442\u0440\u0435\u043b\u043a\u0438 \u0447\u0438\u0442\u0430\u044e\u0442 \u043f\u043e \u043e\u0434\u043d\u043e\u043c\u0443 \u0434\u043d\u044e.",
  "activity.sparkCaption": "\u041f\u0443\u0431\u043b\u0438\u0447\u043d\u044b\u0435 \u0441\u043e\u0431\u044b\u0442\u0438\u044f GitHub \u043f\u043e \u0434\u043d\u044f\u043c \u0437\u0430 \u043f\u043e\u0441\u043b\u0435\u0434\u043d\u0438\u0435 {n} \u0434\u043d\u0435\u0439",
  "activity.day": "\u0414\u0435\u043d\u044c",
  "activity.events": "\u0421\u043e\u0431\u044b\u0442\u0438\u044f",
  "hero.buildLabel": "\u0421\u0411\u041e\u0420\u041a\u0410",
  "hero.buildDeploy": "\u0414\u0435\u043f\u043b\u043e\u0439",
  "hero.buildCommit": "\u041a\u043e\u043c\u043c\u0438\u0442",
  "hero.buildContent": "\u041a\u043e\u043d\u0442\u0435\u043d\u0442",
  "hero.latestPostLabel": "\u041f\u041e\u0421\u041b\u0415\u0414\u041d\u0418\u0419 \u041f\u041e\u0421\u0422",
  "hero.latestPostRead": "\u0427\u0418\u0422\u0410\u0422\u042c",
  "release.label": "\u0420\u0415\u041b\u0418\u0417\u042b",
  "release.loading": "\u0417\u0410\u0413\u0420\u0423\u0417\u041a\u0410",
  "release.none": "\u041d\u0415\u0422 \u0420\u0415\u041b\u0418\u0417\u041e\u0412",
  "release.unavailable": "\u0420\u0415\u041b\u0418\u0417\u042b \u041d\u0415\u0414\u041e\u0421\u0422\u0423\u041f\u041d\u042b",
  "release.open": "\u041e\u0422\u041a\u0420\u042b\u0422\u042c",
  "release.repo": "\u0440\u0435\u043f\u043e\u0437\u0438\u0442\u043e\u0440\u0438\u0439",
  "release.tag": "\u0442\u0435\u0433",
  "release.name": "\u043d\u0430\u0437\u0432\u0430\u043d\u0438\u0435",
  "projects.repoListUnavailable": "\u0441\u043f\u0438\u0441\u043e\u043a \u0440\u0435\u043f\u043e\u0437\u0438\u0442\u043e\u0440\u0438\u0435\u0432 \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u0435\u043d",
  "projects.unknownLanguage": "\u041d\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043d\u043e",
  "terminal.copyHash": "\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u0442\u044c \u0445\u0435\u0448",
  "terminal.hashCopied": "\u0441\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u043d\u043e",
  "terminal.commitFeedUnavailable": "\u043b\u0435\u043d\u0442\u0430 \u043a\u043e\u043c\u043c\u0438\u0442\u043e\u0432 \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u043d\u0430",
  "blog.heading": "\u041f\u043e\u0441\u0442\u044b",
  "blog.tags": "\u0422\u0435\u0433\u0438",
  "blogPost.copyShort": "\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u0442\u044c",
  "blogPost.copiedShort": "\u0441\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u043d\u043e",
  "blogPost.postNav": "\u041d\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u044f \u043f\u043e \u043f\u043e\u0441\u0442\u0430\u043c",
  "projects.pageHeading": "\u041f\u0440\u043e\u0435\u043a\u0442\u044b",
  "projects.prerelease": "\u043f\u0440\u0435-\u0440\u0435\u043b\u0438\u0437",
  "terminal.systemLog": "\u0421\u0438\u0441\u0442\u0435\u043c\u043d\u044b\u0439 \u0436\u0443\u0440\u043d\u0430\u043b",
  "terminal.copyCommand": "\u043d\u0430\u0436\u043c\u0438\u0442\u0435, \u0447\u0442\u043e\u0431\u044b \u0441\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u0442\u044c \u043a\u043e\u043c\u0430\u043d\u0434\u0443",
  "terminal.copied": "\u041a\u043e\u043c\u0430\u043d\u0434\u0430 \u0441\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u043d\u0430",
  "privacy.heading": "\u041a\u043e\u043d\u0444\u0438\u0434\u0435\u043d\u0446\u0438\u0430\u043b\u044c\u043d\u043e\u0441\u0442\u044c",
  "privacy.lastUpdated": "\u043e\u0431\u043d\u043e\u0432\u043b\u0435\u043d\u043e: 2026-06",
  "privacy.sections": "5 \u0440\u0430\u0437\u0434\u0435\u043b\u043e\u0432",
  "settings.system": "\u0441\u0438\u0441\u0442\u0435\u043c\u043d\u0430\u044f",
  "settings.motion": "\u0430\u043d\u0438\u043c\u0430\u0446\u0438\u044f",
  "settings.motionFull": "\u043f\u043e\u043b\u043d\u0430\u044f",
  "settings.motionReduced": "\u0443\u043c\u0435\u043d\u044c\u0448\u0435\u043d\u043d\u0430\u044f",
  "settings.themeDesc": "\u0443\u043f\u0440\u0430\u0432\u043b\u044f\u0435\u0442 \u0446\u0432\u0435\u0442\u043e\u0432\u043e\u0439 \u0441\u0445\u0435\u043c\u043e\u0439. \u0441\u0438\u0441\u0442\u0435\u043c\u043d\u0430\u044f \u0441\u043b\u0435\u0434\u0443\u0435\u0442 \u043d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0430\u043c \u041e\u0421",
  "settings.motionDesc": "\u0443\u043f\u0440\u0430\u0432\u043b\u044f\u0435\u0442 \u0438\u043d\u0442\u0435\u043d\u0441\u0438\u0432\u043d\u043e\u0441\u0442\u044c\u044e \u0430\u043d\u0438\u043c\u0430\u0446\u0438\u0438. \u0443\u043c\u0435\u043d\u044c\u0448\u0435\u043d\u043d\u0430\u044f \u0441\u0432\u043e\u0434\u0438\u0442 \u043f\u0435\u0440\u0435\u0445\u043e\u0434\u044b \u043a \u043c\u0438\u043d\u0438\u043c\u0443\u043c\u0443",
  "settings.fontSizeDesc": "\u0440\u0435\u0433\u0443\u043b\u0438\u0440\u0443\u0435\u0442 \u0431\u0430\u0437\u043e\u0432\u044b\u0439 \u0440\u0430\u0437\u043c\u0435\u0440 \u0442\u0435\u043a\u0441\u0442\u0430 \u0434\u043b\u044f \u0443\u0434\u043e\u0431\u0441\u0442\u0432\u0430 \u0447\u0442\u0435\u043d\u0438\u044f",
  "settings.languageDesc": "устанавливает язык интерфейса и контента. до выбора берётся язык браузера",
  "settings.fontSize": "\u0440\u0430\u0437\u043c\u0435\u0440 \u0448\u0440\u0438\u0444\u0442\u0430",
  "settings.compact": "\u043a\u043e\u043c\u043f\u0430\u043a\u0442\u043d\u044b\u0439",
  "settings.default": "\u043e\u0431\u044b\u0447\u043d\u044b\u0439",
  "settings.large": "\u043a\u0440\u0443\u043f\u043d\u044b\u0439",
  "settings.language": "\u044f\u0437\u044b\u043a",
  "settings.resetDefaults": "Сбросить настройки",
  "settings.defaultsRestored": "\u043d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438 \u0441\u0431\u0440\u043e\u0448\u0435\u043d\u044b",
  "settings.shortcuts": "\u0433\u043e\u0440\u044f\u0447\u0438\u0435 \u043a\u043b\u0430\u0432\u0438\u0448\u0438",
  "settings.shortcutsDesc": "\u0432\u043a\u043b\u044e\u0447\u0430\u0435\u0442 \u043d\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u044e \u043e\u0434\u0438\u043d\u043e\u0447\u043d\u044b\u043c\u0438 \u043a\u043b\u0430\u0432\u0438\u0448\u0430\u043c\u0438 (j, k, g, t, ?)",
  "settings.shortcutsOn": "\u0432\u043a\u043b\u044e\u0447\u0435\u043d\u044b",
  "settings.shortcutsOff": "\u0432\u044b\u043a\u043b\u044e\u0447\u0435\u043d\u044b",

  // 404
  "notFound.goHome": "\u041d\u0430 \u0433\u043b\u0430\u0432\u043d\u0443\u044e",
  "notFound.windowTitle": "\u043e\u0448\u0438\u0431\u043a\u0430 \u2014 404",
  "notFound.error": "\u041c\u0430\u0440\u0448\u0440\u0443\u0442 \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d \u2014 \u043d\u0435\u0442 \u0441\u043e\u043e\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0443\u044e\u0449\u0435\u0433\u043e \u044d\u043d\u0434\u043f\u043e\u0438\u043d\u0442\u0430 \u0434\u043b\u044f \u044d\u0442\u043e\u0433\u043e \u043f\u0443\u0442\u0438",
  "notFound.info": "\u041f\u043e\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435 \u043f\u0435\u0440\u0435\u0439\u0442\u0438 \u043d\u0430 \u0438\u0437\u0432\u0435\u0441\u0442\u043d\u044b\u0439 \u043c\u0430\u0440\u0448\u0440\u0443\u0442 \u0438\u043b\u0438 \u0432\u0435\u0440\u043d\u0438\u0442\u0435\u0441\u044c \u043d\u0430 \u0433\u043b\u0430\u0432\u043d\u0443\u044e",
  "notFound.pageNotFound": "\u0421\u0442\u0440\u0430\u043d\u0438\u0446\u0430 \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d\u0430",
  "notFound.goBack": "\u2190 cd ~",
  "notFound.requested": "\u0417\u0430\u043f\u0440\u043e\u0448\u0435\u043d\u043e",
  "notFound.errorLabel": "\u041e\u0448\u0438\u0431\u043a\u0430",
  "notFound.closest": "\u0411\u043b\u0438\u0436\u0430\u0439\u0448\u0435\u0435 \u0441\u043e\u0432\u043f\u0430\u0434\u0435\u043d\u0438\u0435",
  "notFound.pages": "\u0421\u0442\u0440\u0430\u043d\u0438\u0446\u044b",
  "notFound.posts": "\u0421\u0442\u0430\u0442\u044c\u0438",
  "notFound.projects": "\u041f\u0440\u043e\u0435\u043a\u0442\u044b",

  // keyboard shortcuts
  "shortcuts.title": "\u0413\u043e\u0440\u044f\u0447\u0438\u0435 \u043a\u043b\u0430\u0432\u0438\u0448\u0438",
  "shortcuts.navigation": "\u041d\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u044f",
  "shortcuts.goHome": "\u041d\u0430 \u0433\u043b\u0430\u0432\u043d\u0443\u044e",
  "shortcuts.goProjects": "\u041a \u043f\u0440\u043e\u0435\u043a\u0442\u0430\u043c",
  "shortcuts.goExperience": "\u041a \u043e\u043f\u044b\u0442\u0443",
  "shortcuts.goBlog": "\u041a \u0431\u043b\u043e\u0433\u0443",
  "shortcuts.goSettings": "\u041a \u043d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0430\u043c",
  "shortcuts.sections": "\u0420\u0430\u0437\u0434\u0435\u043b\u044b",
  "shortcuts.nextSection": "\u0421\u043b\u0435\u0434\u0443\u044e\u0449\u0438\u0439 \u0440\u0430\u0437\u0434\u0435\u043b",
  "shortcuts.prevSection": "\u041f\u0440\u0435\u0434\u044b\u0434\u0443\u0449\u0438\u0439 \u0440\u0430\u0437\u0434\u0435\u043b",
  "shortcuts.utilities": "\u0423\u0442\u0438\u043b\u0438\u0442\u044b",
  "shortcuts.cycleTheme": "\u0421\u043c\u0435\u043d\u0438\u0442\u044c \u0442\u0435\u043c\u0443",
  "shortcuts.focusTerminal": "\u0424\u043e\u043a\u0443\u0441 \u043d\u0430 \u0442\u0435\u0440\u043c\u0438\u043d\u0430\u043b",
  "shortcuts.toggleHelp": "\u041f\u043e\u043a\u0430\u0437\u0430\u0442\u044c/\u0441\u043a\u0440\u044b\u0442\u044c \u043f\u043e\u0434\u0441\u043a\u0430\u0437\u043a\u0443",
  "shortcuts.closeBlur": "\u0417\u0430\u043a\u0440\u044b\u0442\u044c",
  "shortcuts.pressToClose": "\u041d\u0430\u0436\u043c\u0438\u0442\u0435 ? \u0447\u0442\u043e\u0431\u044b \u0437\u0430\u043a\u0440\u044b\u0442\u044c",

  // command palette
  "nav.palette": "\u041f\u0430\u043b\u0438\u0442\u0440\u0430 \u043a\u043e\u043c\u0430\u043d\u0434",
  "nav.paletteShort": "\u043f\u0430\u043b\u0438\u0442\u0440\u0430",
  "palette.placeholder": "\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u043a\u043e\u043c\u0430\u043d\u0434\u0443 \u0438\u043b\u0438 \u0437\u0430\u043f\u0440\u043e\u0441",
  "palette.inputLabel": "\u041f\u043e\u0438\u0441\u043a \u043f\u043e \u0441\u0442\u0440\u0430\u043d\u0438\u0446\u0430\u043c, \u043f\u043e\u0441\u0442\u0430\u043c, \u043f\u0440\u043e\u0435\u043a\u0442\u0430\u043c \u0438 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044f\u043c",
  "palette.pages": "\u0421\u0442\u0440\u0430\u043d\u0438\u0446\u044b",
  "palette.posts": "\u041f\u043e\u0441\u0442\u044b",
  "palette.projects": "\u041f\u0440\u043e\u0435\u043a\u0442\u044b",
  "palette.actions": "\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u044f",
  "palette.sections": "\u0420\u0430\u0437\u0434\u0435\u043b\u044b",
  "palette.noMatches": "\u041d\u0435\u0442 \u0441\u043e\u0432\u043f\u0430\u0434\u0435\u043d\u0438\u0439",
  "palette.results": "\u0420\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442\u043e\u0432",
  "palette.words": "\u0441\u043b\u043e\u0432",
  "palette.theme": "\u0422\u0435\u043c\u0430",
  "palette.language": "\u042f\u0437\u044b\u043a",
  "palette.copyEmail": "\u0421\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u0442\u044c \u0430\u0434\u0440\u0435\u0441 \u043f\u043e\u0447\u0442\u044b",
  "palette.hint": "\u2318K / Ctrl K: \u043f\u0430\u043b\u0438\u0442\u0440\u0430 \u043a\u043e\u043c\u0430\u043d\u0434 \u00b7 / : \u0442\u0435\u0440\u043c\u0438\u043d\u0430\u043b",
  "shortcuts.palette": "\u041f\u0430\u043b\u0438\u0442\u0440\u0430 \u043a\u043e\u043c\u0430\u043d\u0434",

  // footer
  "footer.shellHelp": "\u0438\u043d\u0442\u0435\u0440\u0430\u043a\u0442\u0438\u0432\u043d\u044b\u0439 \u0442\u0435\u0440\u043c\u0438\u043d\u0430\u043b — \u043f\u043e\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435: help, ls posts/, cat ratatoskr, open blog, neofetch",
  "footer.terminalInputLabel": "\u041f\u043e\u043b\u0435 \u0432\u0432\u043e\u0434\u0430 \u043a\u043e\u043c\u0430\u043d\u0434\u044b \u0442\u0435\u0440\u043c\u0438\u043d\u0430\u043b\u0430",
  "footer.copyright": "\u041d\u0438\u043a\u0438\u0442\u0430 \u041f\u043e\u0447\u0430\u0435\u0432",

  // experience page
  "experiencePage.comingSoon": "\u0441\u043a\u043e\u0440\u043e",

  // projects page
  "projectsPage.entries": "\u0437\u0430\u043f\u0438\u0441\u0435\u0439",
  "projectsPage.indexLabel": "\u0421\u043f\u0438\u0441\u043e\u043a \u043f\u0440\u043e\u0435\u043a\u0442\u043e\u0432",

  // language switcher
  "lang.switchTo": "\u0421\u043c\u0435\u043d\u0438\u0442\u044c \u044f\u0437\u044b\u043a",
  "lang.en": "EN",
  "lang.ru": "RU",
  "lang.noTranslation": "\u042d\u0442\u043e\u0442 \u043f\u043e\u0441\u0442 \u043f\u043e\u043a\u0430 \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u0435\u043d \u043d\u0430 \u0440\u0443\u0441\u0441\u043a\u043e\u043c",
  "lang.viewOriginal": "\u0427\u0438\u0442\u0430\u0442\u044c \u043e\u0440\u0438\u0433\u0438\u043d\u0430\u043b",

  // meta
  "meta.title": "\u041d\u0438\u043a\u0438\u0442\u0430 \u041f\u043e\u0447\u0430\u0435\u0432 \u2014 AI-\u0438\u043d\u0436\u0435\u043d\u0435\u0440 \u0438 Senior Mobile Developer",
  "meta.description": "AI-\u0438\u043d\u0436\u0435\u043d\u0435\u0440 \u0438 Senior Mobile Developer \u0432 Garage IT. Android-\u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u044f, CI/CD-\u0438\u043d\u0441\u0442\u0440\u0443\u043c\u0435\u043d\u0442\u044b \u0434\u043b\u044f \u043d\u0438\u0445 \u0438 \u043c\u0443\u043b\u044c\u0442\u0438\u0430\u0433\u0435\u043d\u0442\u043d\u044b\u0435 LLM-\u0441\u0438\u0441\u0442\u0435\u043c\u044b.",

  // layout
  "layout.skipToContent": "\u041f\u0435\u0440\u0435\u0439\u0442\u0438 \u043a \u043e\u0441\u043d\u043e\u0432\u043d\u043e\u043c\u0443 \u0441\u043e\u0434\u0435\u0440\u0436\u0438\u043c\u043e\u043c\u0443",
};

const dictionaries: Record<Locale, TranslationKeys> = { en, ru };

export type TranslationKey = keyof typeof en;

export function t(locale: Locale, key: TranslationKey): string {
  return dictionaries[locale]?.[key] ?? en[key];
}
