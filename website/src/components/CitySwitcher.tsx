"use client";

import { motion } from "motion/react";
import { useCity } from "@/context/CityContext";
import type { CityId } from "@/lib/types";

const CITY_TAB_LABEL: Record<CityId, string> = {
  ekb: "Екб",
  tyumen: "Тюмень",
};

export function CitySwitcher({
  className = "",
  fullWidth = false,
  dense = false,
}: {
  className?: string;
  fullWidth?: boolean;
  /** Compact control for the mobile header bar */
  dense?: boolean;
}) {
  const { cityId, cities, setCityId } = useCity();
  const index = Math.max(
    0,
    cities.findIndex((c) => c.city_id === cityId),
  );

  return (
    <div
      className={`relative grid grid-cols-2 rounded-full bg-white/5 p-1 ring-1 ring-[var(--hairline)] ${
        fullWidth ? "w-full" : "inline-grid"
      } ${className}`}
      role="tablist"
      aria-label="Выбор города"
    >
      <motion.span
        className={`pointer-events-none absolute left-1 rounded-full bg-pearl/95 shadow-[0_8px_24px_rgba(0,0,0,0.35)] ${
          dense ? "top-0.5 bottom-0.5" : "top-1 bottom-1"
        }`}
        animate={{ x: index === 0 ? 0 : "100%" }}
        transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
        style={{ width: "calc(50% - 4px)" }}
        aria-hidden
      />
      {cities.map((city) => {
        const active = city.city_id === cityId;
        return (
          <button
            key={city.city_id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`relative z-10 rounded-full transition-colors duration-200 ease-[var(--ease-out)] focus-ring pressable ${
              dense
                ? "min-h-9 px-1.5 py-1.5 text-[0.625rem] leading-tight sm:text-[0.6875rem]"
                : "min-h-11 px-3 py-2 text-xs sm:text-sm"
            } ${active ? "btn-solid-text" : "text-mist chip-idle"}`}
            onClick={() => setCityId(city.city_id as CityId, true)}
          >
            {dense
              ? (CITY_TAB_LABEL[city.city_id as CityId] ?? city.city_name)
              : city.city_name}
          </button>
        );
      })}
    </div>
  );
}
