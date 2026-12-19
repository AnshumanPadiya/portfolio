"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from "react";

export function CodeBlock({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<"pre">) {
  const preRef = useRef<HTMLPreElement>(null);
  const timerRef = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const text = preRef.current?.textContent ?? "";
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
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
    <div className="group relative my-7">
      <pre
        ref={preRef}
        className={[
          "overflow-x-auto border border-ink/15 bg-parchment-deep/80 px-5 py-4 font-mono text-[13.5px] leading-[1.7] text-ink transition-colors duration-200 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[inherit]",
          copied ? "border-ink-accent/45" : "",
          className ?? "",
        ].join(" ")}
        {...props}
      >
        {children}
      </pre>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "Code copied" : "Copy code"}
        className={[
          "absolute top-2.5 right-2.5 cursor-pointer border border-ink/15 bg-parchment/90 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] backdrop-blur-[2px] transition-all duration-200 focus-visible:opacity-100",
          copied
            ? "border-ink-accent/50 text-ink-accent opacity-100"
            : "text-ink-faint opacity-0 hover:border-ink/35 hover:text-ink group-hover:opacity-100",
        ].join(" ")}
      >
        {copied ? "Copied ✓" : "Copy"}
      </button>
    </div>
  );
}
