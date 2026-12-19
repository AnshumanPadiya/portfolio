"use client";

import {
  createElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";

type RevealTag =
  | "div"
  | "article"
  | "section"
  | "header"
  | "footer"
  | "li"
  | "nav"
  | "hr";

interface ScrollRevealProps {
  readonly as?: RevealTag;
  readonly variant?: "text" | "rule";
  readonly delay?: number;
  readonly className?: string;
  readonly children?: ReactNode;
  readonly "aria-hidden"?: boolean;
  readonly "aria-label"?: string;
}

interface RevealElementProps extends HTMLAttributes<HTMLElement> {
  ref: (node: HTMLElement | null) => void;
  "data-reveal"?: "hidden" | "visible";
  "data-reveal-rule"?: "hidden" | "visible";
}

export function ScrollReveal({
  as = "div",
  variant = "text",
  delay = 0,
  className,
  children,
  "aria-hidden": ariaHidden,
  "aria-label": ariaLabel,
}: ScrollRevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const setRef = useCallback((node: HTMLElement | null) => {
    ref.current = node;
  }, []);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          setVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.01,
        rootMargin: "0px 0px -5% 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const state = visible ? "visible" : "hidden";
  const style: (CSSProperties & { "--reveal-delay"?: string }) | undefined =
    delay > 0 ? { "--reveal-delay": `${delay}ms` } : undefined;

  const props: RevealElementProps = {
    ref: setRef,
    className,
    style,
    "aria-hidden": ariaHidden,
    "aria-label": ariaLabel,
    ...(variant === "rule"
      ? { "data-reveal-rule": state }
      : { "data-reveal": state }),
  };

  if (children === undefined) {
    return createElement(as, props);
  }

  return createElement(as, props, children);
}
