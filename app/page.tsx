import { Fragment } from "react";
import { BioTopicsLine } from "@/components/BioTopicsLine";
import { CopyEmailLink } from "@/components/CopyEmailLink";
import { InkConstellation } from "@/components/InkConstellation";
import { ScrollReveal } from "@/components/ScrollReveal";
import { siteConfig } from "@/data/site";

export default function HomePage() {
  const ruleDelay = 260 + siteConfig.bio.length * 120;

  return (
    <section
      aria-labelledby="who-am-i-heading"
      className="mx-auto flex w-full max-w-[65ch] flex-col items-center py-6 text-center sm:py-10"
    >
      <ScrollReveal delay={0}>
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-faint">
          {siteConfig.eyebrow}
        </p>
      </ScrollReveal>

      <ScrollReveal delay={100}>
        <h1
          id="who-am-i-heading"
          className="mb-5 font-serif text-[34px] font-normal tracking-[-0.02em] text-ink sm:text-[40px] leading-[1.2]"
        >
          {siteConfig.fullName}
        </h1>
      </ScrollReveal>

      <InkConstellation />

      <div className="focus-group w-full space-y-5 text-justify hyphens-auto text-[18px] leading-[1.75] text-ink/90">
        {siteConfig.bio.map((paragraph, index) => (
          <ScrollReveal key={index} delay={240 + index * 120}>
            {index === siteConfig.bio.length - 1 ? (
              <BioTopicsLine text={paragraph} />
            ) : (
              <p>{paragraph}</p>
            )}
          </ScrollReveal>
        ))}
      </div>

      <ScrollReveal
        as="hr"
        variant="rule"
        delay={ruleDelay}
        className="my-9 w-10 border-0 border-t border-ink/15"
      />

      <ScrollReveal
        as="nav"
        aria-label="Contact and profiles"
        delay={ruleDelay + 90}
        className="focus-links flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[12px] tracking-[0.04em] text-ink-muted"
      >
        {siteConfig.links.map((link, index) => (
          <Fragment key={link.label}>
            {index > 0 ? (
              <span aria-hidden="true" className="text-ink/25 select-none">
                ·
              </span>
            ) : null}
            {link.href.startsWith("mailto:") ? (
              <CopyEmailLink label={link.label} href={link.href} />
            ) : (
              <a
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                className="ink-link text-ink-muted hover:text-ink"
              >
                {link.label}
              </a>
            )}
          </Fragment>
        ))}
      </ScrollReveal>
    </section>
  );
}
