"use client";

import { useEffect, useRef, useState } from "react";
import type { ProcessStep } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { ProcessSteps } from "@/components/ProcessSteps";
import { Button } from "@/components/ui/Button";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { bindAmbientAutoplay } from "@/lib/autoplay-video";

const VIDEO_SRC = "/videos/process-outbound.mp4";
const POSTER_SRC = "/videos/process-outbound-poster.jpg";

const OUTBOUND_BENEFITS = [
  {
    title: "Редкий формат",
    copy: "Гость видит свою радужку крупно и уносит кадр, которого ни у кого нет.",
  },
  {
    title: "Под ваш бренд",
    copy: "Логотип, знак или хэштег — прямо на отпечатке, если нужно.",
  },
  {
    title: "У каждого свой",
    copy: "Радужка уникальна, как отпечаток. Никто не уедет с «тем же» кадром.",
  },
  {
    title: "Любой формат",
    copy: "Свадьба, корпоратив, день рождения, бренд-ивент — встраиваемся в программу.",
  },
  {
    title: "Живёт после",
    copy: "Показывают друзьям, постят в сети, возвращаются к снимку снова.",
  },
  {
    title: "Всё своё",
    copy: "Камера, свет, фон, печать. Нужна розетка — и работаем.",
  },
] as const;

/** Featured duo on mobile — full copy. */
const OUTBOUND_FEATURED = OUTBOUND_BENEFITS.slice(0, 2);

/** Compact hairline rows on mobile — shortened copy. */
const OUTBOUND_COMPACT = [
  {
    title: "У каждого свой",
    copy: "Радужка уникальна, как отпечаток.",
  },
  {
    title: "Любой формат",
    copy: "Свадьба, корпоратив, бренд-ивент — встраиваемся в программу.",
  },
  {
    title: "Живёт после",
    copy: "Показывают друзьям, постят, возвращаются к снимку.",
  },
  {
    title: "Всё своё",
    copy: "Камера, свет, фон, печать. Нужна розетка.",
  },
] as const;

const EVENT_KINDS = [
  "Корпоративы",
  "Свадьбы",
  "Дни рождения",
  "Вечеринки",
  "Презентации",
  "Закрытые мероприятия",
  "Фестивали",
  "Pop-up события",
  "Бренд-ивенты",
] as const;

function OutboundDesktop() {
  return (
    <>
      <Reveal>
        <div className="process-outbound-glass max-w-2xl">
          <SectionHeading
            title="Выезд на мероприятия"
            description="Макро радужки как интерактив: гости уносят свой кадр, вы — вау-эффект."
          />
        </div>
      </Reveal>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {OUTBOUND_BENEFITS.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.04}>
            <div className="process-outbound-glass h-full">
              <h3 className="process-outbound-cell-title">{item.title}</h3>
              <p className="process-outbound-cell-copy mt-3">{item.copy}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <div className="process-outbound-glass mt-12 max-w-3xl">
          <h3 className="process-outbound-cell-title">Куда ездим</h3>
          <p className="process-outbound-cell-copy mt-3">
            От камерных встреч до больших площадок. Много гостей — поставим несколько точек.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {EVENT_KINDS.map((kind) => (
              <li
                key={kind}
                className="rounded-sm border border-white/25 px-3 py-1.5 text-sm text-pearl/90"
              >
                {kind}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      <Reveal>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="process-outbound-glass">
            <h3 className="process-outbound-cell-title">Смета</h3>
            <p className="process-outbound-cell-copy mt-3">
              Город, длительность, поток гостей, печать — считаем под ваше событие.
              Готовый прайс пришлём после заявки.
            </p>
          </div>
          <div className="process-outbound-glass flex flex-col justify-between gap-6">
            <div>
              <h3 className="process-outbound-cell-title">Обсудим выезд?</h3>
              <p className="process-outbound-cell-copy mt-3">
                Оставьте заявку или напишите в мессенджер в контактах — подберём формат.
              </p>
            </div>
            <div>
              <Button
                href="#booking-outbound"
                variant="ghost"
                className="!min-h-9 !px-4 !py-2 text-[0.8125rem] border-white/30 bg-white/[0.04] hover:bg-white/[0.08]"
              >
                Обсудить выезд
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </>
  );
}

function OutboundMobile() {
  return (
    <div className="outbound-mobile">
      <Reveal>
        <div className="outbound-mobile-intro">
          <SectionHeading
            title="Выезд на мероприятия"
            description="Макро радужки как интерактив: гости уносят свой кадр, вы — вау-эффект."
          />
        </div>
      </Reveal>

      <div className="outbound-mobile-featured">
        {OUTBOUND_FEATURED.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.04}>
            <div className="process-outbound-glass outbound-mobile-featured-card">
              <h3 className="process-outbound-cell-title">{item.title}</h3>
              <p className="process-outbound-cell-copy mt-3">{item.copy}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <ul className="outbound-mobile-stack">
          {OUTBOUND_COMPACT.map((item) => (
            <li key={item.title} className="outbound-mobile-row">
              <h3 className="outbound-mobile-row-title">{item.title}</h3>
              <p className="outbound-mobile-row-copy">{item.copy}</p>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal>
        <div className="outbound-mobile-events">
          <h3 className="outbound-mobile-events-label">Куда ездим</h3>
          <ul className="outbound-mobile-chips scrollbar-none">
            {EVENT_KINDS.map((kind) => (
              <li key={kind} className="outbound-mobile-chip">
                {kind}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      <Reveal>
        <div className="process-outbound-glass outbound-mobile-cta">
          <h3 className="process-outbound-cell-title">Смета под событие</h3>
          <p className="process-outbound-cell-copy mt-3">
            Город, длительность, поток, печать — посчитаем после заявки.
          </p>
          <Button
            href="#booking-outbound"
            variant="ghost"
            className="outbound-mobile-cta-btn mt-5 w-full border-white/30 bg-white/[0.04] hover:bg-white/[0.08]"
          >
            Обсудить выезд
          </Button>
        </div>
      </Reveal>
    </div>
  );
}

/**
 * One full-bleed muted video spanning process + outbound.
 * Video soft via media frost; copy in liquid-glass plaques (desktop)
 * or featured + compact hierarchy (mobile).
 */
export function ProcessOutboundBand({
  steps,
  variant = "desktop",
}: {
  steps: ProcessStep[];
  variant?: "desktop" | "mobile";
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const isMobile = variant === "mobile";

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

    let inView = false;
    const binding = bindAmbientAutoplay(el, {
      when: () => inView,
    });

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        if (inView) binding.tryPlay();
        else el.pause();
      },
      { threshold: 0.05, rootMargin: "12% 0px" },
    );
    io.observe(section);

    return () => {
      io.disconnect();
      binding.dispose();
      el.pause();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="process-outbound relative overflow-hidden border-t border-[var(--hairline)]"
    >
      <div
        className="process-outbound-media-stack"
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
            className="ambient-video process-outbound-media"
            src={VIDEO_SRC}
            poster={POSTER_SRC}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        )}
        <div className="process-outbound-frost" />
        <div className="process-outbound-scrim pointer-events-none absolute inset-0" />
      </div>

      <SectionAtmosphere place="start" soft />

      <div className="process-outbound-content container-page relative z-10 section-pad">
        <div id="process" className="scroll-mt-[calc(var(--header-h)+1rem)]">
          <Reveal>
            <div className="process-outbound-glass">
              <SectionHeading
                title="Как это проходит"
                description="Заявка → звонок → слот. Без разговора запись не открывается."
              />
            </div>
          </Reveal>

          <ProcessSteps steps={steps} variant="glass" />
        </div>

        <div
          id="outbound"
          className="mt-16 scroll-mt-[calc(var(--header-h)+1rem)] border-t border-white/25 pt-14 md:mt-20 md:pt-16"
        >
          {isMobile ? <OutboundMobile /> : <OutboundDesktop />}
        </div>
      </div>
    </section>
  );
}
