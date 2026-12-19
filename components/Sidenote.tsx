"use client";

import { useState, type ReactNode } from "react";

interface SidenoteProps {
  readonly label: string;
  readonly children: ReactNode;
}

/**
 * Tufte-style editorial sidenote:
 * - Floats quietly into the right margin on wide viewports (xl+).
 * - Toggles inline below the line on narrower screens.
 * Uses phrasing elements only so it remains valid HTML inside <p> tags.
 */
export function Sidenote({ label, children }: SidenoteProps) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);

  return (
    <span className="inline">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-expanded={open}
        aria-label={`Toggle note ${label}`}
        className="mx-0.5 inline-flex cursor-pointer align-super font-mono text-[10.5px] leading-none text-ink-accent/85 transition-colors duration-200 hover:text-ink-accent xl:cursor-default"
      >
        {label}
      </button>
      <span
        role="note"
        className={[
          "font-serif text-[14px] leading-[1.6] italic transition-colors duration-200",
          open
            ? "my-3 block border-l border-ink/20 bg-parchment-deep/55 px-3.5 py-2.5 text-left text-ink-muted"
            : "hidden",
          "xl:float-right xl:clear-right xl:my-0 xl:mt-1 xl:-mr-60 xl:mb-4 xl:block xl:w-52 xl:border-l xl:border-ink/15 xl:bg-transparent xl:px-0 xl:py-0 xl:pl-3.5 xl:text-left",
          hovered ? "xl:border-ink-accent/55 xl:text-ink" : "xl:text-ink-faint",
        ].join(" ")}
      >
        <span className="mr-1.5 font-mono text-[10px] not-italic text-ink-accent/85">
          {label}
        </span>
        {children}
      </span>
    </span>
  );
}
