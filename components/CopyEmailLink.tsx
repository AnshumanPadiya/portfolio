"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

interface CopyEmailLinkProps {
  readonly label: string;
  readonly href: string;
}

export function CopyEmailLink({ label, href }: CopyEmailLinkProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const email = href.replace(/^mailto:/i, "");

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleClick = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();

    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = email;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 1800);
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      title={`Copy ${email}`}
      className={[
        "inline-grid cursor-pointer overflow-hidden border-b pb-[2px] align-bottom leading-snug transition-colors duration-200",
        copied
          ? "border-ink-accent text-ink-accent"
          : "border-ink/30 text-ink-muted hover:border-ink-accent hover:text-ink",
      ].join(" ")}
    >
      <span
        className={[
          "col-start-1 row-start-1 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          copied ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100",
        ].join(" ")}
      >
        {label}
      </span>
      <span
        aria-hidden={!copied}
        className={[
          "col-start-1 row-start-1 text-ink-accent transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          copied ? "translate-y-0 opacity-100" : "translate-y-full opacity-0",
        ].join(" ")}
      >
        Copied
      </span>
      <span className="sr-only" aria-live="polite">
        {copied ? `${email} copied to clipboard` : ""}
      </span>
    </a>
  );
}
