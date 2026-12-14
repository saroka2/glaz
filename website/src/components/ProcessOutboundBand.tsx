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
    title: "Уникальный результат для участников",
    copy: "Рисунок радужки у всех разный — как отпечаток пальца. Поэтому каждый гость уезжает со своей, ни на чью не похожей работой.",
  },
  {
    title: "Подходит для разных событий",
    copy: "Свадьба, корпоратив, день города, бренд-ивент — формат гибкий и встраивается в любую программу без сложной режиссуры.",
  },
  {
    title: "Обсуждают и после мероприятия",
    copy: "Гости показывают фото знакомым, выкладывают в соцсети и возвращаются к воспоминанию ещё долго после самого вечера.",
  },
  {
    title: "Приезжаем со всем оборудованием",
    copy: "Камера, оптика, свет, фон, печать — всё своё. Вам не нужно ничего готовить: подключаемся к розетке и работаем.",
  },
  {
    title: "Брендируем снимки под вас",
    copy: "Добавляем ваш логотип, фирменный знак или хэштег мероприятия прямо на отпечаток. Гости уносят домой готовый имиджевый макет, а не безликий кадр.",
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
  "Поп-ап события",
  "Бренд-ивенты",
] as const;

const OUTBOUND_TARIFFS = [
  {
    id: "basic",
    label: "Базовый тариф",
    price: "15 000 ₽",
    unit: "в час",
    items: [
      "до 20 готовых индивидуальных кадров в час (одна радужка на гостя)",
      "печать каждой работы в формате 10×15",
      "обработка и ретушь прямо на месте",
      "гость уносит готовый отпечаток сразу",
      "при потоке можно поставить две мини-студии",
    ],
    note: "Расходники, печать и работа фотографа входят в почасовую ставку.",
  },
  {
    id: "custom",
    label: "Индивидуальный расчёт",
    accent: "под мероприятие",
    items: [
      "известен точный объём гостей на съёмку",
      "формат шире стандартного часа",
      "нужны несколько точек одновременно",
      "есть особые пожелания к оформлению зоны",
    ],
    note: "Опишите задачу в заявке или мессенджере — пришлём смету с расшифровкой.",
  },
] as const;

type OutboundTariff = (typeof OUTBOUND_TARIFFS)[number];

function OutboundTariffCard({
  tariff,
  className = "",
}: {
  tariff: OutboundTariff;
  className?: string;
}) {
  return (
    <div className={`process-outbound-glass outbound-tariff-card ${className}`.trim()}>
      <h3 className="outbound-tariff-label">{tariff.label}</h3>
      {"price" in tariff ? (
        <p className="outbound-tariff-price mt-3">
          <span className="outbound-tariff-price-value">{tariff.price}</span>
          <span className="outbound-tariff-price-unit">{tariff.unit}</span>
        </p>
      ) : (
        <p className="outbound-tariff-accent display-hero italic mt-3">{tariff.accent}</p>
      )}
      <ul className="outbound-tariff-list">
        {tariff.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="outbound-tariff-note">{tariff.note}</p>
    </div>
  );
}

function OutboundDiscussCta({ mobile = false }: { mobile?: boolean }) {
  return (
    <div
      className={
        mobile
          ? "process-outbound-glass outbound-mobile-cta"
          : "process-outbound-glass outbound-tariff-cta mt-6 flex flex-col justify-between gap-6 sm:flex-row sm:items-end"
      }
    >
      <div>
        <h3 className="process-outbound-cell-title">Обсудим выезд?</h3>
        <p className="process-outbound-cell-copy mt-3">
          Оставьте заявку или напишите в мессенджер — подберём формат.
        </p>
      </div>
      <div className={mobile ? undefined : "shrink-0"}>
        <Button
          href="#booking-outbound"
          variant="ghost"
          className={
            mobile
              ? "outbound-mobile-cta-btn mt-5 w-full border-white/30 bg-white/[0.04] hover:bg-white/[0.08]"
              : "!min-h-9 !px-4 !py-2 text-[0.8125rem] border-white/30 bg-white/[0.04] hover:bg-white/[0.08]"
          }
        >
          Обсудить выезд
        </Button>
      </div>
    </div>
  );
}

function OutboundDesktop() {
  return (
    <>
      <Reveal>
        <div className="process-outbound-glass max-w-2xl">
          <SectionHeading
            title="Выезд на мероприятия"
            description="Макро радужки как интерактив: гости уносят свой кадр, вы получаете живой интерактив на площадке."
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
        <div className="outbound-tariffs mt-12">
          <div className="outbound-tariffs-intro">
            <h3 className="outbound-tariffs-title process-outbound-cell-title">
              Сколько стоит{" "}
              <span className="display-hero italic">выезд</span>
            </h3>
            <p className="process-outbound-cell-copy mt-3 max-w-xl">
              Базовая ставка — одна мини-студия. При большом потоке масштабируем.
            </p>
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {OUTBOUND_TARIFFS.map((tariff) => (
              <OutboundTariffCard key={tariff.id} tariff={tariff} className="h-full" />
            ))}
          </div>
          <OutboundDiscussCta />
        </div>
      </Reveal>
    </>
  );
}

function OutboundMobile() {
  return (
    <div className="outbound-mobile">
      <Reveal>
        <div className="outbound-mobile-intro process-outbound-glass">
          <SectionHeading
            title="Выезд на мероприятия"
            description="Макро радужки как интерактив: гости уносят свой кадр, вы получаете живой интерактив на площадке."
          />
        </div>
      </Reveal>

      <div className="outbound-mobile-cards">
        {OUTBOUND_BENEFITS.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.04}>
            <div className="process-outbound-glass outbound-mobile-card">
              <h3 className="process-outbound-cell-title">{item.title}</h3>
              <p className="process-outbound-cell-copy mt-3">{item.copy}</p>
            </div>
          </Reveal>
        ))}
      </div>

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
        <div className="outbound-mobile-tariffs">
          <h3 className="outbound-mobile-events-label">
            Сколько стоит{" "}
            <span className="display-hero italic">выезд</span>
          </h3>
          <p className="process-outbound-cell-copy mb-3">
            Базовая ставка — одна мини-студия. При большом потоке масштабируем.
          </p>
          {OUTBOUND_TARIFFS.map((tariff) => (
            <OutboundTariffCard
              key={tariff.id}
              tariff={tariff}
              className="outbound-mobile-card"
            />
          ))}
        </div>
      </Reveal>

      <Reveal>
        <OutboundDiscussCta mobile />
      </Reveal>
    </div>
  );
}

/**
 * One full-bleed muted video spanning process + outbound.
 * Video soft via media frost; copy in liquid-glass plaques (desktop + mobile).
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
