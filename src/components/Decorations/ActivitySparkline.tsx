import { GITHUB_USERNAME } from "@/lib/constants";
import { useState, useEffect, type KeyboardEvent, type PointerEvent } from "react";
import { EVENT_FORMS, dayFromKey, shortDay } from "@/lib/activity";
import { useLocale } from "@/stores/settingsStore";
import { pluralize } from "@/lib/plural";
import type { TranslationKey } from "@/lib/i18n";
import { PanelShell } from "./_helpers";
import { deferIdle } from "./_utils";
import type { GitHubActivitySummary } from "@/types";

const W = 130;
const H = 32;

function formatSinceLatest(latestIso: string | null, t: (key: TranslationKey) => string): string | null {
  if (!latestIso) return null;
  const diffMs = Date.now() - new Date(latestIso).getTime();
  if (diffMs < 0) return null;
  const mins = Math.floor(diffMs / 60_000);
  const hrs = Math.floor(mins / 60);
  const [n, unit] =
    mins < 60 ? [mins, "activity.unitMin"] as const
    : hrs < 24 ? [hrs, "activity.unitHour"] as const
    : [Math.floor(hrs / 24), "activity.unitDay"] as const;
  return `${n}${t(unit)} ${t("activity.ago")}`;
}

export function ActivitySparkline({ delay = 0 }: { delay?: number }) {
  const { locale, t } = useLocale();
  const up = (key: TranslationKey) => t(key).toLocaleUpperCase(locale);
  const plural = (n: number) => pluralize(n, locale, EVENT_FORMS).toLocaleUpperCase(locale);
  const [announce, setAnnounce] = useState("");
  const [data, setData] = useState<GitHubActivitySummary | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    // Defer decorative fetch off the critical path so it does not race LCP.
    return deferIdle(() => {
      fetch("/api/github/events")
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
        .then((d: GitHubActivitySummary) => {
          if (!Array.isArray(d?.buckets) || !d.buckets.length || d.dates?.length !== d.buckets.length) throw new Error("unexpected payload");
          setData(d);
          setStatus("ready");
        })
        .catch(() => setStatus("unavailable"));
    });
  }, []);

  // Dates exist only after data arrives, so the server HTML and the first client render match.
  const buckets = data?.buckets ?? [];
  const labels = data?.dates.map((date) => shortDay(dayFromKey(date), locale)) ?? [];
  const days = buckets.length;
  const position = (i: number) => days > 1 ? i / (days - 1) : 1;
  const max = Math.max(...buckets, 0);
  // sqrt scaling so single-event days stay visible vs. zero.
  const ys = buckets.map((c) => H - 2 - Math.sqrt(c / Math.max(1, max)) * (H - 4));
  const path = ys.map((y, i) => `${i === 0 ? "M" : "L"}${position(i) * W} ${y.toFixed(1)}`).join(" ");
  const latest = buckets[days - 1] ?? 0;

  const total = data?.total ?? 0;
  const sinceLatest = formatSinceLatest(data?.latest ?? null, t)?.toLocaleUpperCase(locale) ?? null;
  const bucketText = (i: number) => {
    const count = buckets[i]!;
    const label = data?.truncated && i === 0 ? plural(count).replace(String(count), `${count}+`) : plural(count);
    return `${labels[i]} · ${label}`;
  };
  const sample = locale === "ru" ? "ПОСЛЕДНИЕ 100 СОБЫТИЙ" : "LATEST 100 EVENTS";
  const stats = data?.truncated
    ? sample
    : `${up("activity.peak")} ${max} · ${up("activity.avg")} ${Math.round(total / Math.max(1, days))}${up("activity.perDay")}${sinceLatest ? ` · ${up("activity.last")} ${sinceLatest}` : ""}`;
  const readout = !data
    ? up(status === "loading" ? "activity.loading" : "activity.unavailable")
    : active === null ? stats : bucketText(active);

  const onKeyDown = (e: KeyboardEvent) => {
    if (!data) return;
    const cur = active ?? days - 1;
    const next =
      e.key === "ArrowLeft" ? cur - 1
      : e.key === "ArrowRight" ? cur + 1
      : e.key === "Home" ? 0
      : e.key === "End" ? days - 1
      : null;
    if (next === null) return;
    e.preventDefault();
    const clamped = Math.min(days - 1, Math.max(0, next));
    setActive(clamped);
    // Only keyboard moves are announced; pointer moves just update the visible readout.
    setAnnounce(bucketText(clamped));
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!data) return;
    const box = e.currentTarget.getBoundingClientRect();
    setActive(Math.min(days - 1, Math.max(0, Math.round(((e.clientX - box.left) / box.width) * (days - 1)))));
  };

  return (
    <PanelShell
      label="activity"
      labelRight={
        <a
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`GitHub (${t("links.opensNewWindow")})`}
          className="text-muted-foreground-dim hover:text-foreground transition-colors duration-150"
        >
          → GH
        </a>
      }
      delay={delay}
    >
      <div className="px-5 py-3">
        <p
          className="text-label select-none"
          // Two lines reserved: the summary wraps in a narrow panel, and the height stays fixed as the readout changes.
          style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.08em", minHeight: 28, lineHeight: "14px" }}
        >
          <span className={active !== null ? "text-foreground/90" : "text-muted-foreground-dim"}>{readout}</span>
        </p>

        <div
          tabIndex={data ? 0 : -1}
          role="group"
          aria-label={`${t("activity.sparkLabel").replace("{n}", String(days))} UTC${data?.truncated ? ` · ${sample}` : ""}`}
          aria-keyshortcuts="ArrowLeft ArrowRight Home End"
          className="relative mt-2"
          style={{ height: H }}
          onKeyDown={onKeyDown}
          onFocus={() => {
            if (!data) return;
            // Focus lands on today and announces it, so keyboard reading starts from a known day.
            const start = active ?? days - 1;
            setActive(start);
            setAnnounce(bucketText(start));
          }}
          onBlur={() => {
            setActive(null);
            setAnnounce("");
          }}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setActive(null)}
        >
          <svg aria-hidden="true" width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block overflow-visible">
            <line x1={0} y1={H - 2} x2={W} y2={H - 2} stroke="var(--border)" vectorEffect="non-scaling-stroke" />
            {data && (
              <path
                d={path}
                fill="none"
                stroke="var(--foreground)"
                strokeWidth={1.5}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                className="rule-draw"
              />
            )}
          </svg>
          {data && (
            <span
              aria-hidden="true"
              className="absolute size-[5px] -translate-1/2 bg-foreground"
              style={{ left: "100%", top: `${(ys[days - 1]! / H) * 100}%` }}
            />
          )}
          {active !== null && (
            <span
              aria-hidden="true"
              className="absolute top-0 bottom-0 w-px bg-foreground/40 pointer-events-none"
              style={{ left: `${position(active) * 100}%` }}
            />
          )}
        </div>

        <div
          className="flex justify-between mt-1 text-muted-foreground-dim select-none"
          style={{ fontFamily: "var(--font-mono)", fontSize: "max(11px, 0.6875rem)", lineHeight: 1, minHeight: 11 }}
          aria-hidden="true"
        >
          <span>{data ? `${labels[0]} · UTC` : " "}</span>
          {data && <span className="text-foreground/80">{up("activity.today")} {latest}{data.truncated && days === 1 ? "+" : ""}</span>}
        </div>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announce}
        </p>

        {data && (
          <div className="sr-only">
            <table>
              <caption>{data.truncated ? sample : t("activity.sparkCaption").replace("{n}", String(days))} · UTC</caption>
              <thead>
                <tr><th scope="col">{t("activity.day")}</th><th scope="col">{t("activity.events")}</th></tr>
              </thead>
              <tbody>
                {buckets.map((count, i) => (
                  <tr key={i}><th scope="row">{labels[i]}</th><td>{count}{data.truncated && i === 0 ? "+" : ""}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PanelShell>
  );
}
