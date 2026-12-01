"use client";

import { useEffect, useRef, useState } from "react";
import { CitySwitcher } from "@/components/CitySwitcher";

/**
 * City plaque starts lower over the hero, then sticks under the header.
 * When stuck (screenshot level), soft backdrop blur kicks in.
 */
export function MobileCityBar() {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const headerH =
      Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--header-h",
        ),
      ) || 64;

    const io = new IntersectionObserver(
      ([entry]) => {
        setStuck(!entry?.isIntersecting);
      },
      {
        // Fire when sentinel leaves the area above the sticky dock
        rootMargin: `-${headerH + 4}px 0px 0px 0px`,
        threshold: 0,
      },
    );

    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  return (
    <div className="relative pt-[var(--header-h)]">
      {/* Marks the natural position; when it scrolls away, plaque is stuck */}
      <div ref={sentinelRef} className="pointer-events-none absolute inset-x-0 top-[var(--header-h)] h-px" aria-hidden />
      <div
        className={`sticky z-40 transition-[background,border-color,backdrop-filter,box-shadow] duration-300 ${
          stuck
            ? "border-b border-[var(--hairline)] bg-void/65 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-2xl supports-[backdrop-filter]:bg-void/50"
            : "bg-transparent"
        }`}
        style={{ top: "var(--header-h)" }}
      >
        <div
          className={`container-page transition-[padding] duration-300 ${
            stuck ? "py-2.5" : "pb-1 pt-4"
          }`}
        >
          <CitySwitcher fullWidth />
        </div>
      </div>
    </div>
  );
}
