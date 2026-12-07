"use client";

import { useEffect, useRef, useState } from "react";
import type { ProcessStep } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/Button";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";

const VIDEO_SRC = "/videos/process-outbound.mp4";
const POSTER_SRC = "/videos/process-outbound-poster.jpg";

const OUTBOUND_BENEFITS = [
  {
    title: "Нестандартный формат для гостей",
    copy: "Не очередная фотозона — гости видят свою радужку вблизи и уносят кадр, который ни у кого не повторится.",
  },
  {
    title: "Брендируем снимки под вас",
    copy: "По запросу добавим логотип, фирменный знак или хэштег мероприятия прямо на отпечаток.",
  },
  {
    title: "Уникальный результат для каждого",
    copy: "Рисунок радужки у всех разный — как отпечаток пальца. Каждый гость уезжает со своей работой.",
  },
  {
    title: "Подходит для разных событий",
    copy: "Свадьба, корпоратив, день рождения, бренд-ивент — формат гибкий и встраивается в программу.",
  },
  {
    title: "Обсуждают и после мероприятия",
    copy: "Гости показывают фото знакомым, выкладывают в соцсети и возвращаются к воспоминанию ещё долго.",
  },
  {
    title: "Приезжаем со всем оборудованием",
    copy: "Камера, оптика, свет, фон, печать — всё своё. Подключаемся к розетке и работаем.",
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
        <div className="process-outbound-frost" />
        <div className="process-outbound-scrim pointer-events-none absolute inset-0" />
      </div>

      <SectionAtmosphere place="start" soft />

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

          <ol className="process-outbound-cells mt-12 grid gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-4 lg:gap-10">
            {steps.map((step, i) => (
              <Reveal
                key={step.id}
                as="li"
                mode="once"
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
            <div className="process-outbound-glass max-w-2xl">
              <SectionHeading
                title="Выездная съёмка радужки на мероприятиях"
                description="Добавьте на событие необычный интерактив: макро-портрет радужки, который гости запоминают и обсуждают. Мы берём на себя процесс, оборудование и результат."
              />
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {OUTBOUND_BENEFITS.map((item, i) => (
              <Reveal key={item.title} mode="once" delay={i * 0.04}>
                <div className="process-outbound-glass h-full">
                  <h3 className="process-outbound-cell-title">{item.title}</h3>
                  <p className="process-outbound-cell-copy mt-3">{item.copy}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal mode="once">
            <div className="process-outbound-glass mt-12 max-w-3xl">
              <h3 className="process-outbound-cell-title">Для каких мероприятий</h3>
              <p className="process-outbound-cell-copy mt-3">
                Камерные встречи или крупные площадки — формат масштабируется. Если нужен
                большой поток гостей, согласуем несколько точек съёмки.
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

          <Reveal mode="once">
            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              <div className="process-outbound-glass">
                <h3 className="process-outbound-cell-title">Условия выезда</h3>
                <p className="process-outbound-cell-copy mt-3">
                  Стоимость и состав команды считаем индивидуально: город, длительность,
                  число гостей и формат печати. Чужих «тарифов с потолка» на сайте нет —
                  пришлём понятную смету после заявки.
                </p>
                <p className="process-outbound-cell-copy mt-4 text-pearl/70">
                  Индивидуальный расчёт под ваше мероприятие.
                </p>
              </div>
              <div className="process-outbound-glass flex flex-col justify-between gap-6">
                <div>
                  <h3 className="process-outbound-cell-title">
                    Хотите добавить эффект, о котором будут говорить?
                  </h3>
                  <p className="process-outbound-cell-copy mt-3">
                    Оставьте заявку — свяжемся, уточним детали и подберём формат выезда.
                    Если удобнее быстро — пишите в мессенджер в блоке контактов.
                  </p>
                </div>
                <div>
                  <Button href="#booking-outbound" variant="solid">
                    Обсудить выезд
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
