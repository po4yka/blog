import { Reveal } from "./ui/Reveal";
import { useCallback, useEffect, useRef, useState } from "react";
import { OperatorPanel } from "./Terminal";
import { SectionHeader } from "./SectionHeader";
import { Localized, T, TCount } from "./ui/T";
import { ErrorBoundary } from "./ErrorBoundary";
import { roles, skills } from "@/data/experienceData";
import { MotionProvider } from "./MotionProvider";
import { stagger } from "@/lib/motion";
import { useSettings, useLocale } from "@/stores/settingsStore";

const TAG_HIGHLIGHT_STYLE = {
  color: "var(--foreground)",
  backgroundColor: "var(--muted)",
};

/** At most about 70 characters of 15px Geist Sans in a line. */
const MEASURE = "max-w-[30rem]";

function RoleEntry({
  role,
  hoveredTag,
  onTagHover,
}: {
  role: (typeof roles)[number];
  hoveredTag: string | null;
  onTagHover: (tag: string | null) => void;
}) {
  const [start = "", end] = role.period.split(" — ");
  const [startRu = start, endRu = end] = role.ru.period.split(" — ");
  const current = end === "Present";
  return (
    <div className="relative py-6 pl-5 sm:pl-0 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-x-8 font-sans">
      {/* Rail node: filled for a role that is still running. */}
      <span
        aria-hidden="true"
        className={`absolute top-[1.8rem] sm:top-8 left-0 sm:left-[calc(9rem+0.75rem)] size-[9px] border border-foreground/70 ${current ? "bg-foreground" : "bg-background"}`}
      />
      {/* One line above the title on phones, a stacked column from sm. */}
      <div className="flex flex-wrap gap-x-1 sm:block sm:pt-0.5 text-mono text-muted-foreground tabular-nums">
        <p className="m-0 whitespace-nowrap"><Localized en={start} ru={startRu} /></p>
        {end && (
          <p className="m-0 whitespace-nowrap">
            <span className="sm:hidden">— </span>
            <Localized en={end} ru={endRu ?? end} />
          </p>
        )}
        {role.location && (
          <p className="m-0 mt-1 hidden sm:block text-muted-foreground-dim">
            <Localized en={role.location} ru={role.ru.location} />
          </p>
        )}
      </div>
      <div className={`min-w-0 ${MEASURE}`}>
      <h2 className="m-0 mt-1 sm:mt-0 text-foreground font-sans text-lg leading-snug font-medium">
        <Localized en={role.title} ru={role.ru.title} />
      </h2>
      <p className="m-0 mt-0.5 text-foreground text-mono-lg font-medium">
        {role.company}
        {role.location && (
          <span className="sm:hidden text-muted-foreground font-normal">
            <span aria-hidden="true">{" · "}</span>
            <Localized en={role.location} ru={role.ru.location} />
          </span>
        )}
      </p>

      <p className="m-0 mt-3 text-foreground/85 text-mono-lg leading-relaxed text-pretty">
        <Localized en={role.description} ru={role.ru.description} />
      </p>

      {/* Highlights */}
      {role.highlights && (
        <ul className="m-0 mt-3 space-y-1.5 pl-4 text-foreground/85 text-mono-lg leading-relaxed text-pretty marker:text-muted-foreground-dim">
          {role.highlights.map((h, i) => (
            <li key={i} className="list-disc">
              <Localized en={h} ru={role.ru.highlights[i] ?? h} />
            </li>
          ))}
        </ul>
      )}

      {/* Tags */}
      {role.tags && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {role.tags.map((tag) => {
            const tagKey = tag.toLowerCase();
            const isHighlighted = hoveredTag === tagKey;
            return (
              <span
                key={tag}
                data-tag={tagKey}
                className="px-2 py-0.5 text-muted-foreground bg-muted cursor-default text-mono transition-colors duration-150"
                style={{
                  borderRadius: "2px",
                  ...(isHighlighted ? TAG_HIGHLIGHT_STYLE : undefined),
                }}
                onMouseEnter={() => onTagHover(tagKey)}
                onMouseLeave={() => onTagHover(null)}
              >
                {tag}
              </span>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}

function SkillsSection({ group }: { group: (typeof skills)[number] }) {
  return (
    <div className="grid sm:grid-cols-[9rem_1fr] gap-x-8 gap-y-0.5 py-1.5 font-sans text-sm leading-relaxed">
      <span className="text-muted-foreground">
        <Localized en={group.label} ru={group.labelRu} />
      </span>
      <span className={`text-foreground/85 ${MEASURE}`}>
        {group.items.map((item, i) => (
          <span key={item}>
            <span>{item}</span>
            {i < group.items.length - 1 && <span className="text-muted-foreground-dim" aria-hidden="true">{"\u00a0· "}</span>}
          </span>
        ))}
      </span>
    </div>
  );
}

function computePaths(
  container: HTMLElement | null,
  hoveredTag: string | null,
): { d: string; length: number }[] {
  if (!hoveredTag || !container) return [];

  const containerRect = container.getBoundingClientRect();
  const scrollTop = container.scrollTop;
  const tags = container.querySelectorAll<HTMLElement>(`[data-tag="${hoveredTag}"]`);
  if (tags.length < 2) return [];

  const rects = Array.from(tags).map((el) => {
    const r = el.getBoundingClientRect();
    return {
      x: r.left + r.width / 2 - containerRect.left,
      y: r.top + r.height / 2 - containerRect.top + scrollTop,
    };
  });

  const source = rects[0]!;
  return rects.slice(1).map((target) => {
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const cpOffset = Math.min(60, Math.abs(dy) * 0.3);
    const d = `M ${source.x} ${source.y} C ${source.x + cpOffset} ${(source.y + target.y) / 2}, ${target.x - cpOffset} ${(source.y + target.y) / 2}, ${target.x} ${target.y}`;
    const length = Math.sqrt(dx * dx + dy * dy) * 1.3;
    return { d, length };
  });
}

function TagConnections({
  containerRef,
  hoveredTag,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
  hoveredTag: string | null;
}) {
  const { reduceMotion } = useSettings();
  const [paths, setPaths] = useState<{ d: string; length: number }[]>([]);

  useEffect(() => {
    setPaths(computePaths(containerRef.current, hoveredTag));
  }, [hoveredTag, containerRef]);

  if (paths.length === 0) return null;

  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      style={{ zIndex: 10 }}
    >
      {paths.map((p, i) => (
        <g key={i}>
          <path
            d={p.d}
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="1.5"
            strokeOpacity="0.2"
            strokeLinecap="round"
            strokeDasharray={p.length}
            strokeDashoffset={reduceMotion ? 0 : p.length}
            style={
              reduceMotion
                ? undefined
                : {
                    animation: "draw-line var(--dur-base) var(--ease-out) forwards",
                    animationDelay: `${i * Math.round(stagger.base * 1000)}ms`,
                  }
            }
          />
        </g>
      ))}
    </svg>
  );
}

export function ExperiencePage() {
  const [hoveredTag, setHoveredTag] = useState<string | null>(null);
  const rolesContainerRef = useRef<HTMLDivElement>(null);
  const { locale } = useLocale();

  const handleTagHover = useCallback((tag: string | null) => {
    setHoveredTag(tag);
  }, []);

  return (
    <ErrorBoundary>
    <MotionProvider>
    <div className="space-y-8">
      <SectionHeader
        level={1}
        number="05"
        label="EXPERIENCE"
        heading={<T k="experience.heading" />}
        meta={<TCount n={roles.length} forms={{ en: ["role", "roles"], ru: ["должность", "должности", "должностей"] }} />}
      />

      {/* Work history */}
      <div className="space-y-4">
        <OperatorPanel delay={0.05}>
          <div ref={rolesContainerRef} className="relative">
            <TagConnections containerRef={rolesContainerRef} hoveredTag={hoveredTag} />
            {/* Timeline rail: one hairline through every role's node. */}
            <span
              aria-hidden="true"
              className="absolute top-8 bottom-8 left-[4px] sm:left-[calc(9rem+0.75rem+4px)] w-px bg-border"
            />
            <ol className="list-none m-0 p-0">
              {roles.map((role) => (
                <li key={role.period} className="border-b border-border/50 last:border-b-0">
                  <RoleEntry role={role} hoveredTag={hoveredTag} onTagHover={handleTagHover} />
                </li>
              ))}
            </ol>
          </div>
        </OperatorPanel>
      </div>

      {/* Skills */}
      <div className="space-y-4">
        <OperatorPanel label={locale === "ru" ? "Навыки" : "Skills"} delay={0.05}>
          <Reveal className="space-y-1" speed="slow">
            {skills.map((group) => (
              <SkillsSection key={group.label} group={group} />
            ))}
          </Reveal>
        </OperatorPanel>
      </div>

    </div>
    </MotionProvider>
    </ErrorBoundary>
  );
}
