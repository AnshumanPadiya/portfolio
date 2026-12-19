import type { ComponentPropsWithoutRef, ReactNode } from "react";
import Link from "next/link";
import type { MDXComponents } from "next-mdx-remote-client/rsc";
import { CodeBlock } from "@/components/CodeBlock";
import { FoldMark } from "@/components/FoldMark";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Sidenote } from "@/components/Sidenote";
import { SqsDlqDiagram } from "@/components/SqsDlqDiagram";

interface NoteProps {
  readonly title?: string;
  readonly children: ReactNode;
}

function Note({ title, children }: NoteProps) {
  return (
    <ScrollReveal>
      <aside className="my-8 border-l border-ink/25 bg-parchment-deep/65 px-5 py-4 text-[16px] leading-[1.75] text-ink-muted">
        {title ? (
          <p className="mb-1.5 text-center font-mono text-[10.5px] uppercase tracking-[0.15em] text-ink-faint">
            {title}
          </p>
        ) : null}
        <div className="text-justify hyphens-auto [&>:last-child_p]:mb-0">
          {children}
        </div>
      </aside>
    </ScrollReveal>
  );
}

function FoldRule() {
  return (
    <ScrollReveal
      className="my-10 flex items-center justify-center gap-4 text-ink/35"
      aria-hidden={true}
    >
      <span className="fold-rule-line h-px w-12 origin-right bg-ink/15" />
      <FoldMark className="h-3 w-3" />
      <span className="fold-rule-line h-px w-12 origin-left bg-ink/15" />
    </ScrollReveal>
  );
}

function Anchor({
  href = "",
  children,
  ...props
}: ComponentPropsWithoutRef<"a">) {
  const isInternal = href.startsWith("/") || href.startsWith("#");

  if (isInternal) {
    return (
      <Link href={href} className="ink-link" {...props}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="ink-link"
      {...props}
    >
      {children}
    </a>
  );
}

export const mdxComponents: MDXComponents = {
  Note,
  FoldRule,
  Sidenote,
  SqsDlqDiagram: () => (
    <ScrollReveal>
      <SqsDlqDiagram />
    </ScrollReveal>
  ),
  h1: (props: ComponentPropsWithoutRef<"h1">) => (
    <ScrollReveal>
      <h1
        className="mt-12 mb-4 text-center font-serif text-[28px] font-normal tracking-[-0.015em] text-ink leading-[1.3]"
        {...props}
      />
    </ScrollReveal>
  ),
  h2: (props: ComponentPropsWithoutRef<"h2">) => (
    <ScrollReveal>
      <h2
        className="mt-11 mb-3.5 text-center font-serif text-[23px] font-normal tracking-[-0.01em] text-ink leading-[1.35]"
        {...props}
      />
    </ScrollReveal>
  ),
  h3: (props: ComponentPropsWithoutRef<"h3">) => (
    <ScrollReveal>
      <h3
        className="mt-8 mb-2.5 text-center font-serif text-[19px] font-medium text-ink leading-[1.4]"
        {...props}
      />
    </ScrollReveal>
  ),
  p: (props: ComponentPropsWithoutRef<"p">) => (
    <ScrollReveal>
      <p
        className="mb-5 text-justify hyphens-auto text-[18px] leading-[1.75] text-ink/90"
        {...props}
      />
    </ScrollReveal>
  ),
  a: Anchor,
  ul: (props: ComponentPropsWithoutRef<"ul">) => (
    <ScrollReveal>
      <ul
        className="mb-6 list-disc pl-6 space-y-2 text-[17.5px] leading-[1.75] text-ink/90 marker:text-ink-faint"
        {...props}
      />
    </ScrollReveal>
  ),
  ol: (props: ComponentPropsWithoutRef<"ol">) => (
    <ScrollReveal>
      <ol
        className="mb-6 list-decimal pl-6 space-y-2 text-[17.5px] leading-[1.75] text-ink/90 marker:font-mono marker:text-[13px] marker:text-ink-faint"
        {...props}
      />
    </ScrollReveal>
  ),
  li: (props: ComponentPropsWithoutRef<"li">) => (
    <li className="pl-1 text-justify hyphens-auto" {...props} />
  ),
  blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
    <ScrollReveal>
      <blockquote
        className="my-7 border-l border-ink/25 pl-5 text-justify hyphens-auto font-serif italic text-[18px] leading-[1.75] text-ink-muted"
        {...props}
      />
    </ScrollReveal>
  ),
  hr: () => (
    <ScrollReveal
      as="hr"
      variant="rule"
      className="my-10 mx-auto w-16 border-0 border-t border-ink/15"
    />
  ),
  code: (props: ComponentPropsWithoutRef<"code">) => (
    <code
      className="rounded-[2px] bg-parchment-deep px-1.5 py-0.5 font-mono text-[0.84em] text-ink"
      {...props}
    />
  ),
  pre: (props: ComponentPropsWithoutRef<"pre">) => (
    <ScrollReveal>
      <CodeBlock {...props} />
    </ScrollReveal>
  ),
  strong: (props: ComponentPropsWithoutRef<"strong">) => (
    <strong className="font-semibold text-ink" {...props} />
  ),
  em: (props: ComponentPropsWithoutRef<"em">) => (
    <em className="italic" {...props} />
  ),
  table: (props: ComponentPropsWithoutRef<"table">) => (
    <ScrollReveal className="my-7 overflow-x-auto">
      <table
        className="w-full border-collapse text-left text-[15.5px]"
        {...props}
      />
    </ScrollReveal>
  ),
  th: (props: ComponentPropsWithoutRef<"th">) => (
    <th
      className="border-b border-ink/20 pb-2 pr-4 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted"
      {...props}
    />
  ),
  td: (props: ComponentPropsWithoutRef<"td">) => (
    <td
      className="border-b border-ink/10 py-2.5 pr-4 text-ink/90"
      {...props}
    />
  ),
};
