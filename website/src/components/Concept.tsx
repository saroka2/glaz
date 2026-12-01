"use client";

import { useEffect, useRef, useState } from "react";
import { useCity } from "@/context/CityContext";
import { AnimatePresence, motion } from "motion/react";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";

/**
 * Hero-like full-bleed treatment: cover video + soft vignette overlays,
 * text with shadow for read on the media. Video stays rotated 90°.
 */
export function Concept() {
  const { city } = useCity();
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
    <section
      id="concept"
      className="relative overflow-hidden border-t border-[var(--hairline)] min-h-[min(86vh,42rem)]"
    >
      <div className="absolute inset-0" aria-hidden>
        <div className="concept-media absolute inset-0">
          {reducedMotion ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/videos/concept-orbit-frame.jpg"
              alt=""
              className="concept-orbit-media"
            />
          ) : (
            <video
              ref={videoRef}
              className="concept-orbit-media"
              src="/videos/concept-orbit-hq.mp4"
              muted
              loop
              playsInline
              autoPlay
              preload="auto"
              poster="/videos/concept-orbit-frame.jpg"
            />
          )}
          {/* Hero-style soft vignette — no hard cut, full-bleed media underneath */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: [
                "radial-gradient(ellipse 72% 68% at 62% 48%, transparent 0%, rgba(7,8,10,0.28) 52%, rgba(7,8,10,0.78) 100%)",
                "radial-gradient(ellipse 90% 85% at 10% 55%, rgba(7,8,10,0.9) 0%, rgba(7,8,10,0.42) 40%, transparent 70%)",
                "linear-gradient(to top, rgba(7,8,10,0.92) 0%, rgba(7,8,10,0.45) 20%, rgba(7,8,10,0.12) 46%, transparent 70%)",
                "linear-gradient(to bottom, rgba(7,8,10,0.55) 0%, transparent 28%)",
              ].join(","),
            }}
          />
        </div>
      </div>

      <div className="section-pad relative z-10 flex min-h-[min(86vh,42rem)] items-center">
        <div className="container-page">
          <Reveal mode="once">
            <div className="max-w-md lg:max-w-xl">
              <SectionHeading
                className="[&_p]:text-pearl/90 [&_p]:[text-shadow:0_1px_18px_rgba(0,0,0,0.8)]"
                titleClassName="[text-shadow:0_2px_28px_rgba(0,0,0,0.85),0_0_48px_rgba(0,0,0,0.45)]"
                title="Радужка — как отдельная галактика"
                description="Макрофотография радужки открывает узор, который нельзя увидеть в повседневности: волокна, пигменты, глубина цвета. Каждая работа — художественный портрет взгляда, а не медицинская диагностика."
              />
              <AnimatePresence mode="wait">
                <motion.p
                  key={city.city_id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                  className="mt-6 text-sm text-silver [text-shadow:0_1px_18px_rgba(0,0,0,0.8)]"
                >
                  Студия: {city.city_name}
                </motion.p>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
