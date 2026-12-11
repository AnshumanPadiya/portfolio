"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FoldMark } from "@/components/FoldMark";
import { siteConfig } from "@/data/site";

interface NavItem {
  readonly label: string;
  readonly href: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: "Projects", href: "/projects" },
  { label: "Blogs", href: "/blogs" },
  { label: "Experience", href: "/experience" },
];

export function TopNav() {
  const pathname = usePathname();

  const isRouteActive = (href: string): boolean => {
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="w-full max-w-2xl mx-auto px-6 pt-10 pb-6 sm:pt-14 sm:pb-8">
      <div className="flex flex-col items-center gap-4 text-center">
        <Link
          href="/"
          aria-label={`${siteConfig.name} — Home`}
          className="inline-flex items-center gap-2 text-sm tracking-[0.04em] text-[#1C1B18] opacity-85 hover:opacity-100 transition-opacity duration-150"
        >
          <FoldMark className="h-3.5 w-3.5 text-[#1C1B18]/70" />
          <span className="font-serif italic text-[17px] leading-none">
            {siteConfig.name}
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex items-center justify-center gap-8 sm:gap-10"
        >
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "relative pb-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-opacity duration-150",
                  active
                    ? "text-[#1C1B18] opacity-100"
                    : "text-[#4B473F] opacity-75 hover:opacity-100 hover:text-[#1C1B18]",
                ].join(" ")}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={[
                    "pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[#1C1B18] transition-opacity duration-150",
                    active ? "opacity-80" : "opacity-0",
                  ].join(" ")}
                />
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
