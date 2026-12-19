import { Fragment, type CSSProperties } from "react";
import { siteConfig } from "@/data/site";

export default function HomePage() {
  return (
    <section
      aria-labelledby="who-am-i-heading"
      className="mx-auto flex w-full max-w-[65ch] flex-col items-center py-6 text-center sm:py-10"
    >
      <p className="ink-enter mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#5E594F]">
        {siteConfig.eyebrow}
      </p>

      <h1
        id="who-am-i-heading"
        style={{ "--enter-delay": "45ms" } as CSSProperties}
        className="ink-enter mb-8 font-serif text-[34px] font-normal tracking-[-0.02em] text-[#1C1B18] sm:text-[40px] leading-[1.2]"
      >
        {siteConfig.fullName}
      </h1>

      <div
        style={{ "--enter-delay": "90ms" } as CSSProperties}
        className="ink-enter w-full space-y-5 text-justify hyphens-auto text-[18px] leading-[1.75] text-[#1C1B18]/90"
      >
        {siteConfig.bio.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      <hr
        style={{ "--enter-delay": "140ms" } as CSSProperties}
        className="rule-enter my-9 w-10 border-0 border-t border-[#1C1B18]/15"
      />

      <nav
        aria-label="Contact and profiles"
        style={{ "--enter-delay": "180ms" } as CSSProperties}
        className="ink-enter flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[12px] tracking-[0.04em] text-[#4B473F]"
      >
        {siteConfig.links.map((link, index) => (
          <Fragment key={link.label}>
            {index > 0 ? (
              <span aria-hidden="true" className="text-[#1C1B18]/25 select-none">
                ·
              </span>
            ) : null}
            <a
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
              className="ink-link text-[#4B473F] hover:text-[#1C1B18]"
            >
              {link.label}
            </a>
          </Fragment>
        ))}
      </nav>
    </section>
  );
}
