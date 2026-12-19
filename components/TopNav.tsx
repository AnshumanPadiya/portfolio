"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FoldMark } from "@/components/FoldMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { siteConfig } from "@/data/site";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface NavItem {
  readonly label: string;
  readonly href: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: "Projects", href: "/projects" },
  { label: "Blogs", href: "/blogs" },
  { label: "Experience", href: "/experience" },
];

interface IndicatorState {
  readonly left: number;
  readonly width: number;
  readonly visible: boolean;
  readonly glide: boolean;
}

export function TopNav() {
  const pathname = usePathname();
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [indicator, setIndicator] = useState<IndicatorState>({
    left: 0,
    width: 0,
    visible: false,
    glide: false,
  });

  const activeHref =
    NAV_ITEMS.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    )?.href ?? null;

  const measure = useCallback(
    (allowGlide: boolean) => {
      if (!activeHref) {
        setIndicator((prev) =>
          prev.visible ? { ...prev, visible: false, glide: true } : prev
        );
        return;
      }

      const activeEl = linkRefs.current[activeHref];
      if (!activeEl) {
        return;
      }

      const nextLeft = activeEl.offsetLeft;
      const nextWidth = activeEl.offsetWidth;

      setIndicator((prev) => {
        if (
          prev.left === nextLeft &&
          prev.width === nextWidth &&
          prev.visible
        ) {
          return prev;
        }
        return {
          left: nextLeft,
          width: nextWidth,
          visible: true,
          glide: allowGlide && prev.visible,
        };
      });
    },
    [activeHref]
  );

  useIsomorphicLayoutEffect(() => {
    measure(true);
  }, [measure]);

  useEffect(() => {
    const onResize = () => measure(false);
    window.addEventListener("resize", onResize);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) measure(false);
    });

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
    };
  }, [measure]);

  return (
    <header className="relative w-full max-w-2xl mx-auto px-6 pt-10 pb-6 sm:pt-14 sm:pb-8">
      <div className="absolute right-6 top-9 sm:top-13">
        <ThemeToggle />
      </div>

      <div className="flex flex-col items-center gap-4 text-center">
        <Link
          href="/"
          aria-label={`${siteConfig.name} — Home`}
          className="group inline-flex items-center gap-2 text-sm tracking-[0.04em] text-ink opacity-85 hover:opacity-100 transition-opacity duration-200"
        >
          <FoldMark className="h-3.5 w-3.5 text-ink/70 transition-colors duration-200 group-hover:text-ink" />
          <span className="font-serif italic text-[17px] leading-none">
            {siteConfig.name}
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="relative flex items-center justify-center gap-8 sm:gap-10"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeHref === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                ref={(el) => {
                  linkRefs.current[item.href] = el;
                }}
                aria-current={active ? "page" : undefined}
                className={[
                  "relative pb-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-[color,opacity] duration-200",
                  active
                    ? "text-ink opacity-100"
                    : "text-ink-muted opacity-75 hover:opacity-100 hover:text-ink",
                ].join(" ")}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}

          <span
            aria-hidden="true"
            style={{
              width: indicator.width,
              transform: `translateX(${indicator.left}px) scaleX(${
                indicator.visible ? 1 : 0.4
              })`,
              opacity: indicator.visible ? 0.8 : 0,
            }}
            className={[
              "pointer-events-none absolute bottom-0 left-0 h-px origin-center bg-ink motion-reduce:transition-none",
              indicator.glide
                ? "transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                : "transition-opacity duration-200 ease-out",
            ].join(" ")}
          />
        </nav>
      </div>
    </header>
  );
}
