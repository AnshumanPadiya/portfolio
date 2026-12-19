import type { Metadata } from "next";
import { ScrollReveal } from "@/components/ScrollReveal";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected software instruments, visual explanations, and technical experiments.",
};

export default function ProjectsPage() {
  return (
    <section
      aria-labelledby="projects-heading"
      className="mx-auto w-full max-w-[65ch] py-4 text-center sm:py-6"
    >
      <ScrollReveal as="header" className="mb-12">
        <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#5E594F]">
          Selected Works
        </p>
        <h1
          id="projects-heading"
          className="font-serif text-[32px] font-normal tracking-[-0.015em] text-[#1C1B18] leading-[1.25]"
        >
          Projects
        </h1>
      </ScrollReveal>

      <ol className="focus-list divide-y divide-[#1C1B18]/15 border-t border-b border-[#1C1B18]/15">
        {projects.map((project, index) => (
          <li key={project.title} className="py-8 sm:py-9">
            <ScrollReveal
              as="article"
              delay={index === 0 ? 90 : 0}
              className="flex flex-col items-center"
            >
              <div className="mb-2 flex items-baseline justify-center gap-3">
                <h2 className="font-serif text-[22px] font-normal text-[#1C1B18] leading-[1.3]">
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ink-link"
                  >
                    {project.title}
                  </a>
                </h2>
                {project.year ? (
                  <span className="font-mono text-[11px] tracking-[0.08em] text-[#5E594F]">
                    {project.year}
                  </span>
                ) : null}
              </div>

              <p className="mb-3.5 w-full max-w-[56ch] text-justify hyphens-auto text-[17px] leading-[1.75] text-[#4B473F]">
                {project.description}
              </p>

              <p className="mb-3 font-mono text-[11px] tracking-[0.06em] text-[#5E594F]">
                {project.tags.join(" · ")}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-[11.5px] tracking-[0.04em] text-[#4B473F]">
                {project.demoHref ? (
                  <>
                    <a
                      href={project.demoHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ink-link text-[#4B473F] hover:text-[#1C1B18]"
                    >
                      {project.demoLabel ?? "Demo"}{" "}
                      <span aria-hidden="true" className="arrow-ne">
                        ↗
                      </span>
                    </a>
                    <span
                      aria-hidden="true"
                      className="text-[#1C1B18]/25 select-none"
                    >
                      ·
                    </span>
                  </>
                ) : null}
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ink-link text-[#4B473F] hover:text-[#1C1B18]"
                >
                  {project.linkLabel ?? "View project"}{" "}
                  <span aria-hidden="true" className="arrow-ne">
                    ↗
                  </span>
                </a>
              </div>
            </ScrollReveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
