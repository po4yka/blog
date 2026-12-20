import { projects } from "@/data/projectsData";
import { SectionHeader } from "./SectionHeader";
import { Localized, T, TCount } from "./ui/T";
import { Plate } from "./ui/Plate";
import { plateCaption } from "@/lib/plate";

/** Server-only (no client directive): static HTML with both languages, no JS. */
export function Projects() {
  // Featured first (stable sort keeps file order inside each group), so non-featured entries only fill gaps.
  const homeProjects = [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)).slice(0, 4);

  return (
    <section id="projects" aria-labelledby="projects-heading" className="space-y-5">
      <SectionHeader
        number="04"
        label="PROJECTS"
        heading={<T k="projects.heading" />}
        meta={<TCount n={projects.length} forms={{ en: ["project", "projects"], ru: ["проект", "проекта", "проектов"] }} />}
        id="projects-heading"
      />
      <div className="col-body space-y-0">
        {homeProjects.map((project) => (
          <a
            key={project.slug}
            href={`/projects#${project.slug}`}
            className="group flex items-start gap-2 py-4 border-b border-border last:border-b-0 -mx-2 px-2 hover:bg-card transition-colors duration-150 rounded-[2px]"
          >
            <Plate slug={project.slug ?? project.id} platform={project.platforms[0]} size={32} className="hidden sm:block mt-0.5" />

            <div className="flex-1 min-w-0 wrap-anywhere">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-medium group-hover:underline underline-offset-4">{project.name}</span>
                <span className="label-meta">{project.year}</span>
              </div>
              <p className="mt-1 text-muted-foreground text-sm leading-relaxed max-w-[70ch]">
                <Localized en={project.description} ru={project.ru.description} />
              </p>
              <span className="hidden sm:block mt-2 label-meta text-muted-foreground-dim" data-decode="hover">
                {plateCaption(project.slug ?? project.id, project.platforms[0])}
              </span>
            </div>
          </a>
        ))}
      </div>

      {/* View all link */}
      <div className="col-body pt-1">
        <a
          href="/projects"
          className="text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors duration-200 inline-flex items-center min-h-[44px] font-mono text-mono-sm"
        >
          {/* The accessible name starts with the visible text (WCAG 2.5.3);
              the sr-only part says where the link goes. */}
          <T k="projects.viewAll" />
          <span className="sr-only">
            {" — "}
            <T k="projects.viewAllLabel" />
          </span>
        </a>
      </div>
    </section>
  );
}
