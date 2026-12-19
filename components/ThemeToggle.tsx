"use client";

import { useEffect, useState, type MouseEvent } from "react";

type Theme = "light" | "dark";

interface DocumentWithViewTransition extends Document {
  startViewTransition?: (updateCallback: () => void) => { finished: Promise<void> };
}

function applyTheme(next: Theme) {
  const root = document.documentElement;
  if (next === "dark") {
    root.dataset.theme = "dark";
  } else {
    delete root.dataset.theme;
  }

  try {
    window.localStorage.setItem("theme", next);
  } catch {
    // Ignore storage errors in restricted contexts
  }

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", next === "dark" ? "#181613" : "#E3D5BD");
  }
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const initial: Theme =
      document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(initial);
  }, []);

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const doc = document as DocumentWithViewTransition;

    if (!doc.startViewTransition || prefersReduced) {
      applyTheme(next);
      setTheme(next);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const root = document.documentElement;
    root.style.setProperty("--theme-x", `${x}px`);
    root.style.setProperty("--theme-y", `${y}px`);
    root.style.setProperty("--theme-r", `${maxRadius}px`);

    doc.startViewTransition(() => {
      applyTheme(next);
      setTheme(next);
    });
  };

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to Daylight Parchment" : "Switch to Lamplight mode"}
      title={isDark ? "Parchment" : "Lamplight"}
      className="group inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink-faint transition-colors duration-200 hover:text-ink"
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-12"
      >
        {isDark ? (
          <>
            <circle
              cx="10"
              cy="10"
              r="3.25"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <path
              d="M10 2.5V4.2M10 15.8V17.5M2.5 10H4.2M15.8 10H17.5M4.7 4.7L5.9 5.9M14.1 14.1L15.3 15.3M15.3 4.7L14.1 5.9M5.9 14.1L4.7 15.3"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
          </>
        ) : (
          <path
            d="M14.8 12.6A5.6 5.6 0 0 1 7.4 5.2a5.6 5.6 0 1 0 7.4 7.4Z"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </button>
  );
}
