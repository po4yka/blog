import { projects } from "@/data/projectsData";
import { SectionHeader } from "./SectionHeader";
import { Localized, T, TCount } from "./ui/T";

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
            className="group block py-4 border-b border-border last:border-b-0 -mx-2 px-2 hover:bg-card transition-colors duration-150 rounded-[2px] wrap-anywhere"
          >
            <h3 className="group-hover:underline underline-offset-4">{project.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground tabular-nums">
              {[project.platforms.join(", "), project.year].filter(Boolean).join(" · ")}
              {project.status && (
                <>
                  {" · "}
                  <span className="whitespace-nowrap">
                    <Localized en={project.status} ru={project.ru.status} />
                  </span>
                </>
              )}
            </p>
            <p className="mt-2 text-foreground/85 text-sm leading-relaxed max-w-[70ch]">
              <Localized en={project.description} ru={project.ru.description} />
            </p>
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
