"use client";

import { useEffect, useRef } from "react";

export function PaperSheen() {
  const sheenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sheenRef.current;
    if (!el) return;

    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!finePointer || reducedMotion) return;

    let currentX = window.innerWidth * 0.5;
    let currentY = window.innerHeight * 0.2;
    let targetX = currentX;
    let targetY = currentY;
    let rafId = 0;

    const tick = () => {
      rafId = 0;
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      currentX += dx * 0.08;
      currentY += dy * 0.08;

      el.style.setProperty("--sheen-x", `${currentX.toFixed(1)}px`);
      el.style.setProperty("--sheen-y", `${currentY.toFixed(1)}px`);

      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      el.style.opacity = "1";
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerLeave = () => {
      el.style.opacity = "0";
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave
      );
    };
  }, []);

  return (
    <div
      ref={sheenRef}
      aria-hidden="true"
      style={{ opacity: 0 }}
      className="paper-sheen"
    />
  );
}
