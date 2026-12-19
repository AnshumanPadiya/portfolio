import type { Metadata } from "next";
import { ScrollReveal } from "@/components/ScrollReveal";
import { experience } from "@/data/experience";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Chronological work history across payment systems, backend engineering, and AWS infrastructure.",
};

function HighlightList({ items }: { readonly items: readonly string[] }) {
  return (
    <ul className="mx-auto w-full max-w-[56ch] space-y-3 text-[16.5px] leading-[1.75] text-[#1C1B18]/90">
      {items.map((bullet, index) => (
        <ScrollReveal
          key={index}
          as="li"
          delay={Math.min(index * 55, 165)}
          className="grid grid-cols-[auto_1fr] gap-2.5 text-justify hyphens-auto"
        >
          <span
            aria-hidden="true"
            className="font-mono text-[12px] leading-[1.75] text-[#5E594F] select-none"
          >
            —
          </span>
          <span>{bullet}</span>
        </ScrollReveal>
      ))}
    </ul>
  );
}

export default function ExperiencePage() {
  return (
    <section
      aria-labelledby="experience-heading"
      className="mx-auto w-full max-w-[65ch] py-4 text-center sm:py-6"
    >
      <ScrollReveal as="header" className="mb-12">
        <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#5E594F]">
          Curriculum Vitae
        </p>
        <h1
          id="experience-heading"
          className="font-serif text-[32px] font-normal tracking-[-0.015em] text-[#1C1B18] leading-[1.25]"
        >
          Experience
        </h1>
      </ScrollReveal>

      <ol className="divide-y divide-[#1C1B18]/15 border-t border-b border-[#1C1B18]/15">
        {experience.map((item, index) => (
          <li
            key={`${item.company}-${item.duration}`}
            className="py-9 sm:py-10"
          >
            <article className="flex flex-col items-center">
              <ScrollReveal
                delay={index === 0 ? 80 : 0}
                className="flex flex-col items-center"
              >
                <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#5E594F]">
                  <span>{item.duration}</span>
                  {item.location ? (
                    <>
                      <span aria-hidden="true" className="mx-2 text-[#1C1B18]/25">
                        ·
                      </span>
                      <span>{item.location}</span>
                    </>
                  ) : null}
                </p>

                <h2 className="font-serif text-[22px] font-normal text-[#1C1B18] leading-[1.35]">
                  {item.role}
                </h2>

                <p className="mb-6 font-serif italic text-[17.5px] text-[#4B473F]">
                  {item.companyUrl ? (
                    <a
                      href={item.companyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ink-link text-[#4B473F] hover:text-[#1C1B18]"
                    >
                      {item.company}
                    </a>
                  ) : (
                    item.company
                  )}
                </p>
              </ScrollReveal>

              {item.sections && item.sections.length > 0 ? (
                <div className="w-full space-y-7">
                  {item.sections.map((section) => (
                    <div key={section.heading} className="w-full">
                      <ScrollReveal>
                        <h3 className="mb-3 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[#5E594F]">
                          {section.heading}
                        </h3>
                      </ScrollReveal>
                      <HighlightList items={section.highlights} />
                    </div>
                  ))}
                </div>
              ) : null}

              {item.highlights && item.highlights.length > 0 ? (
                <HighlightList items={item.highlights} />
              ) : null}
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
