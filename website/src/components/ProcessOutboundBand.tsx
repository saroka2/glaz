"use client";

import { useEffect, useRef, useState } from "react";
import type { ProcessStep } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/Button";

const VIDEO_SRC = "/videos/process-outbound.mp4";
const POSTER_SRC = "/videos/process-outbound-poster.jpg";

/**
 * One full-bleed muted video spanning process + outbound.
 * Video soft via media frost; all copy sits in rounded liquid-glass plaques.
 */
export function ProcessOutboundBand({ steps }: { steps: ProcessStep[] }) {
  const sectionRef = useRef<HTMLElement>(null);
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
    const section = sectionRef.current;
    const el = videoRef.current;
    if (!section || !el || reducedMotion) return;

    el.muted = true;
    el.defaultMuted = true;
    el.volume = 0;
    el.loop = true;
    el.setAttribute("playsinline", "");
    el.setAttribute("webkit-playsinline", "");

    let inView = false;

    const play = () => {
      if (!inView || document.visibilityState !== "visible") return;
      const attempt = () => {
        el.play().catch(() => undefined);
      };
      if (el.readyState >= 2) attempt();
      else el.addEventListener("loadeddata", attempt, { once: true });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        if (inView) play();
        else el.pause();
      },
      { threshold: 0.05, rootMargin: "12% 0px" },
    );
    io.observe(section);

    const onVis = () => {
      if (document.visibilityState !== "visible") el.pause();
      else play();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      el.pause();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="process-outbound relative overflow-hidden border-t border-[var(--hairline)]"
    >
      <div
        className="process-outbound-media-stack absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={POSTER_SRC}
          alt=""
          className="process-outbound-fill"
          decoding="async"
        />
        {reducedMotion ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={POSTER_SRC}
            alt=""
            className="process-outbound-media"
            decoding="async"
          />
        ) : (
          <video
            ref={videoRef}
            className="process-outbound-media"
            src={VIDEO_SRC}
            poster={POSTER_SRC}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        )}
        {/* Frost only inside media stack — blurs video, never content (z-10) */}
        <div className="process-outbound-frost" />
        <div className="process-outbound-scrim pointer-events-none absolute inset-0" />
      </div>

      <div className="process-outbound-content container-page relative z-10 section-pad">
        <div id="process" className="scroll-mt-[calc(var(--header-h)+1rem)]">
          <Reveal mode="once">
            <div className="process-outbound-glass">
              <SectionHeading
                title="От заявки до готовой работы"
                description="Запись подтверждается администратором после разговора — это заявка, а не мгновенный слот."
              />
            </div>
          </Reveal>

          {/* Same liquid-glass plaques as outbound — no square tiles */}
          <ol className="process-outbound-cells mt-12 grid gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-4 lg:gap-10">
            {steps.map((step, i) => (
              <Reveal
                key={step.id}
                as="li"
                delay={i * 0.05}
                className="process-outbound-cell"
              >
                <div className="process-outbound-glass">
                  <span className="process-outbound-cell-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="process-outbound-cell-title">{step.title}</h3>
                  <p className="process-outbound-cell-copy">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        <div
          id="outbound"
          className="mt-16 scroll-mt-[calc(var(--header-h)+1rem)] border-t border-white/25 pt-14 md:mt-20 md:pt-16"
        >
          <Reveal mode="once">
            <div className="max-w-xl">
              <div className="process-outbound-glass">
                <SectionHeading
                  title="Съёмка на вашем мероприятии"
                  description="Можем приехать на свадьбу, день рождения или корпоратив — если формат согласован заранее. Город, оборудование и стоимость обсуждаются индивидуально; заявка не подтверждает выезд автоматически."
                />
              </div>
              <div className="mt-8">
                <Button href="#booking-outbound" variant="solid">
                  Обсудить выезд
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
