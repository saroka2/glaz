"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CERTIFICATE_FONT_WEIGHT,
  type CertificateFont,
  type MeasureText,
} from "@/lib/certificates/layout";

export const CERTIFICATE_CSS_FONT: Record<CertificateFont, string> = {
  sans: "var(--font-sans)",
  script: "var(--font-marck)",
};

const CSS_VARIABLE: Record<CertificateFont, string> = {
  sans: "--font-sans",
  script: "--font-marck",
};

/** Used for SSR and until web fonts are loaded; replaced by canvas metrics after hydration. */
const approximateMeasure: MeasureText = (text, font, fontSize) =>
  Array.from(text).length * fontSize * (font === "script" ? 0.42 : 0.5);

export function useCertificateMeasure(): MeasureText {
  const [families, setFamilies] = useState<Record<CertificateFont, string> | null>(null);

  useEffect(() => {
    let cancelled = false;
    const root = getComputedStyle(document.documentElement);
    const resolved = {
      sans: root.getPropertyValue(CSS_VARIABLE.sans).trim() || "sans-serif",
      script: root.getPropertyValue(CSS_VARIABLE.script).trim() || "cursive",
    };
    Promise.all([
      document.fonts.load(`${CERTIFICATE_FONT_WEIGHT.sans} 40px ${resolved.sans}`, "0123456789 ABCXYZ"),
      document.fonts.load(`${CERTIFICATE_FONT_WEIGHT.script} 24px ${resolved.script}`, "Привет, Hello!"),
    ])
      .catch(() => undefined)
      .then(() => {
        if (!cancelled) setFamilies(resolved);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return useMemo<MeasureText>(() => {
    if (!families) return approximateMeasure;
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return approximateMeasure;
    const cache = new Map<string, number>();
    return (text, font, fontSize) => {
      const key = `${font}|${fontSize}|${text}`;
      const hit = cache.get(key);
      if (hit !== undefined) return hit;
      ctx.font = `${CERTIFICATE_FONT_WEIGHT[font]} ${fontSize}px ${families[font]}`;
      const width = ctx.measureText(text).width;
      cache.set(key, width);
      return width;
    };
  }, [families]);
}
