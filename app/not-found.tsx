import Link from "next/link";
import { FoldMark } from "@/components/FoldMark";
import { ScrollReveal } from "@/components/ScrollReveal";

export default function NotFound() {
  return (
    <ScrollReveal
      as="section"
      className="mx-auto flex w-full max-w-[54ch] flex-col items-center py-12 text-center"
    >
      <FoldMark className="mb-5 h-5 w-5 text-ink/45" />
      <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-faint">
        404 — Blank Folio
      </p>
      <h1 className="mb-4 font-serif text-[30px] font-normal text-ink">
        This page has not been written yet.
      </h1>
      <p className="mb-8 text-[17px] leading-[1.75] text-ink-muted">
        The link you followed may have moved or never existed in this notebook.
      </p>
      <Link
        href="/"
        className="ink-link font-mono text-[11.5px] uppercase tracking-[0.14em] text-ink-muted hover:text-ink"
      >
        <span aria-hidden="true" className="arrow-w">
          ←
        </span>{" "}
        Return home
      </Link>
    </ScrollReveal>
  );
}
