import { useSyncExternalStore } from "react";
import { SectionHeader } from "./SectionHeader";
import { Panel } from "./ui/Panel";
import { Reveal } from "./ui/Reveal";
import { T } from "./ui/T";
import { closestRoutes, type KnownRoute } from "@/lib/routeMatch";

// The path never changes while the page is open.
const noSubscribe = () => () => {};

const GROUPS = [
  { key: "notFound.pages", kind: "page" },
  { key: "notFound.posts", kind: "post" },
  { key: "notFound.projects", kind: "project" },
] as const;

function RouteList({ routes }: { routes: KnownRoute[] }) {
  return (
    <ul className="flex flex-col md:gap-1.5">
      {routes.map((r) => (
        <li key={r.href} className="flex items-center md:items-baseline gap-2 min-w-0">
          <a
            href={r.href}
            lang={r.lang}
            className={`inline-flex items-center min-h-11 md:min-h-0 min-w-11 md:min-w-0 py-1.5 md:py-0 wrap-anywhere text-foreground/80 hover:text-foreground hover:underline underline-offset-4 transition-colors duration-150 ${r.kind === "page" ? "font-mono text-mono-sm" : "font-sans text-sm"}`}
          >
            {r.label}
          </a>
          {r.kind === "post" && r.lang && (
            <span className="label-meta text-muted-foreground-dim" aria-hidden="true">{r.lang}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * The 404 page. Every known route is in the static HTML, in both languages; once the
 * island runs it reads the requested path and lists the closest real routes first.
 */
export function NotFound({ routes }: { routes: KnownRoute[] }) {
  // The requested path exists only in the browser: the server snapshot is null,
  // so hydration matches the static HTML and the match appears right after.
  const path = useSyncExternalStore(noSubscribe, () => window.location.pathname, () => null);
  const closest = path ? closestRoutes(path, routes) : [];

  return (
    <div className="pt-16">
      <Reveal as={Panel} clip="visible" speed="slow" className="p-4 md:p-6 flex flex-col gap-6">
        <SectionHeader
          level={1}
          number="!!"
          label="404"
          heading={<T k="notFound.pageNotFound" />}
          marks={false}
        />

        <div className="flex flex-col items-start gap-2">
          {/* The line keeps its height until the browser fills in the path. */}
          <p className="font-mono text-mono leading-[1.7] min-h-[1.7em] wrap-anywhere" aria-live="polite">
            {path && (
              <>
                <span className="text-muted-foreground label-meta"><T k="notFound.requested" /> ·</span>{" "}
                <span className="text-foreground/80">{path}</span>
              </>
            )}
          </p>
          <a
            href="/"
            className="inline-flex items-center min-h-11 md:min-h-0 font-sans text-sm font-medium text-foreground hover:text-emphasis underline underline-offset-4 transition-colors duration-150"
          >
            <T k="notFound.goHome" />
          </a>
        </div>

        {closest.length > 0 && (
          <section aria-labelledby="nf-closest" className="flex flex-col gap-2">
            <h2 id="nf-closest" className="label-meta text-muted-foreground"><T k="notFound.closest" /></h2>
            <RouteList routes={closest} />
          </section>
        )}

        <div className="grid gap-6 sm:grid-cols-3 pt-6 border-t border-border">
          {GROUPS.map(({ key, kind }) => {
            const list = routes.filter((r) => r.kind === kind);
            return list.length === 0 ? null : (
              <section key={kind} aria-labelledby={`nf-${kind}`} className="flex flex-col gap-2 min-w-0">
                <h2 id={`nf-${kind}`} className="label-meta text-muted-foreground"><T k={key} /></h2>
                <RouteList routes={list} />
              </section>
            );
          })}
        </div>
      </Reveal>
    </div>
  );
}
