"use client";

import { useEffect, useState } from "react";

export type ViewportMode = "mobile" | "tablet" | "desktop";

/** Keep in sync with globals.css max-width: 767px and layout viewport script. */
const MOBILE_MAX_PX = 767;

function resolveMode(width: number): ViewportMode {
  if (width <= MOBILE_MAX_PX) return "mobile";
  if (width < 1100) return "tablet";
  return "desktop";
}

function modeFromDom(): ViewportMode {
  const vp = document.documentElement.getAttribute("data-vp");
  if (vp === "mobile") return "mobile";
  return resolveMode(window.innerWidth);
}

function syncDataVp(width: number) {
  document.documentElement.setAttribute(
    "data-vp",
    width <= MOBILE_MAX_PX ? "mobile" : "wide",
  );
}

/**
 * Stable SSR/client first paint (`desktop` stub), then real mode after mount.
 * HomeShell must wait for `ready` so phone never hydrates a mismatched tree.
 */
export function useViewportMode() {
  const [mode, setMode] = useState<ViewportMode>("desktop");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const update = () => {
      syncDataVp(window.innerWidth);
      setMode(modeFromDom());
    };
    /* eslint-disable react-hooks/set-state-in-effect -- real viewport after SSR desktop stub */
    update();
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  return {
    mode,
    ready,
    isMobile: mode === "mobile",
    isTablet: mode === "tablet",
    isDesktop: mode === "desktop",
  };
}
