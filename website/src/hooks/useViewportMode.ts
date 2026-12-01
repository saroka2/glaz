"use client";

import { useEffect, useState } from "react";

export type ViewportMode = "mobile" | "tablet" | "desktop";

function resolveMode(width: number): ViewportMode {
  if (width < 768) return "mobile";
  if (width < 1100) return "tablet";
  return "desktop";
}

function getInitialMode(): ViewportMode {
  if (typeof window === "undefined") return "desktop";
  return resolveMode(window.innerWidth);
}

export function useViewportMode() {
  const [mode, setMode] = useState<ViewportMode>(getInitialMode);

  useEffect(() => {
    const update = () => setMode(resolveMode(window.innerWidth));
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  return {
    mode,
    isMobile: mode === "mobile",
    isTablet: mode === "tablet",
    isDesktop: mode === "desktop",
  };
}
