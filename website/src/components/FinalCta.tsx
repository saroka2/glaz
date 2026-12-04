"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/Reveal";
import type { HomepageContent } from "@/lib/types";

/** Full-bleed video CTA — Hero/Gallery soft vignette, text stays readable. */
export function FinalCta({ content }: { content: HomepageContent }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || reducedMotion) return;
    el.muted = true;
    el.loop = true;
    const play = () => {
      el.play().catch(() => undefined);
    };
    if (el.readyState >= 2) play();
    else el.addEventListener("loadeddata", play, { once: true });

    const onVis = () => {
      if (document.visibilityState === "visible") play();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [reducedMotion]);

  return (
    <section className="relative overflow-hidden border-t border-[var(--hairline)]">
      <div className="absolute inset-0" aria-hidden>
        {!reducedMotion ? (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-90"
            src="/videos/final-cta.mp4"
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
          />
        ) : null}
        {/* Soft cinematic dissolve — same family as Hero / Concept */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: [
              "radial-gradient(ellipse 70% 65% at 50% 45%, transparent 0%, rgba(7,8,10,0.3) 48%, rgba(7,8,10,0.82) 100%)",
              "radial-gradient(ellipse 95% 90% at 50% 100%, rgba(7,8,10,0.88) 0%, rgba(7,8,10,0.4) 40%, transparent 72%)",
              "linear-gradient(to top, rgba(7,8,10,0.92) 0%, rgba(7,8,10,0.45) 22%, rgba(7,8,10,0.15) 48%, transparent 72%)",
              "linear-gradient(to bottom, rgba(7,8,10,0.55) 0%, transparent 32%)",
            ].join(","),
          }}
        />
      </div>

      <div className="container-page relative z-10 section-pad text-center">
        {/* Lead + support + decoration as one entrance — choreograph: TOGETHER */}
        <Reveal mode="once">
          <div className="mx-auto mb-6 flex justify-center" aria-hidden="true">
            <span className="optical-mark" style={{ width: 22, height: 22 }} />
          </div>
          <h2 className="display-lobster mx-auto max-w-3xl text-balance text-[clamp(2.4rem,6vw,4.8rem)] text-pearl [text-shadow:0_2px_28px_rgba(0,0,0,0.85),0_0_48px_rgba(0,0,0,0.45)]">
            {content.final_cta_title}
          </h2>
          <div className="mt-10 flex justify-center">
            <Button href="#booking">{content.final_cta_button}</Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
