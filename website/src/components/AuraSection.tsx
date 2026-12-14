"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/Button";
import { HeroStars } from "@/components/HeroStars";
import { bindAmbientAutoplay } from "@/lib/autoplay-video";

const AURA_VIDEO_SRC = "/videos/aura-bg.mp4";
const AURA_VIDEO_POSTER = "/images/aura/aura-bg-poster.webp";

function diagTileClass(index: number) {
  const rhythm = index % 3;
  if (rhythm === 0) return "aura-diag-tile--tall";
  if (rhythm === 1) return "aura-diag-tile--mid";
  return "aura-diag-tile--short";
}

const BLOCKS = [
  {
    title: "Что это",
    text: "Снимок вашей ауры в цвете: ореол вокруг портрета. Цвет, форма и размер отражают состояние «здесь и сейчас» — не макро радужки, а отдельный взгляд на себя.",
  },
  {
    title: "Как проходит",
    text: "Короткий сеанс в студии. Снимаем одно или два фото с интервалом, если нужна динамика. Дальше — графики и отчёт той глубины, которую выберете.",
  },
  {
    title: "Что получите",
    text: "Портрет с ореолом и показателями с датчиков камеры на графиках. По желанию — письменный разбор или комментарий специалиста. Тарифы — в блоке цен.",
  },
] as const;

/** Sample diagnostics — sensor pad + two report layouts. */
const DIAGNOSTICS = [
  {
    src: "/images/aura/aura-sensor.webp",
    alt: "Планшет AURA Camera: датчики для кисти руки",
    caption: "Съёмка: рука на датчиках",
  },
  {
    src: "/images/aura/aura-report-a.webp",
    alt: "Пример отчёта AURA Camera: аура, чакры и шкалы энергии",
    caption: "Отчёт: аура и энергия",
  },
  {
    src: "/images/aura/aura-report-b.webp",
    alt: "Пример отчёта «Фото ауры и чакр»: силуэт, графики и чакры",
    caption: "Отчёт: чакры и графики",
  },
] as const;

/** Seven centers — labels for the diagram legend (reading order crown → root). */
const CENTERS = [
  { id: "sahasrara", name: "Сахасрара", hint: "корона", tone: "var(--iris)" },
  { id: "ajna", name: "Аджна", hint: "третий глаз", tone: "#6b7fd7" },
  { id: "vishuddha", name: "Вишуддха", hint: "горло", tone: "#5aa0c8" },
  { id: "anahata", name: "Анахата", hint: "сердце", tone: "#5c9b7a" },
  { id: "manipura", name: "Манипура", hint: "солнечное", tone: "#c4a35a" },
  { id: "svadhi", name: "Свадхистана", hint: "сакральный", tone: "var(--amber)" },
  { id: "muladhara", name: "Муладхара", hint: "корень", tone: "#c45a5a" },
] as const;

function AuraDiagnosticsCarousel() {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="aura-diag-marquee"
      role="region"
      aria-label="Примеры диагностики ауры"
      data-paused={reduceMotion ? "true" : undefined}
      onMouseEnter={(e) => e.currentTarget.setAttribute("data-paused", "true")}
      onMouseLeave={(e) => {
        if (!reduceMotion) e.currentTarget.removeAttribute("data-paused");
      }}
      onPointerDown={(e) => {
        if (e.pointerType === "touch") {
          e.currentTarget.setAttribute("data-paused", "true");
        }
      }}
      onPointerUp={(e) => {
        if (e.pointerType === "touch" && !reduceMotion) {
          e.currentTarget.removeAttribute("data-paused");
        }
      }}
      onPointerCancel={(e) => {
        if (e.pointerType === "touch" && !reduceMotion) {
          e.currentTarget.removeAttribute("data-paused");
        }
      }}
    >
      <div className="aura-diag-marquee__track">
        {[0, 1].flatMap((copy) =>
          DIAGNOSTICS.map((item, index) => (
            <figure
              key={`${copy}-${item.src}`}
              className={`aura-diag-tile aura-diag__frame ${diagTileClass(index)}`}
              aria-hidden={copy === 1 ? true : undefined}
            >
              <div className="aura-diag-tile__well relative overflow-hidden">
                <Image
                  src={item.src}
                  alt={copy === 0 ? item.alt : ""}
                  fill
                  className="object-contain object-center p-2 sm:p-2.5"
                  sizes="(max-width:768px) 55vw, 18rem"
                  loading="lazy"
                  draggable={false}
                />
              </div>
              <figcaption className="aura-diag-tile__caption">
                {item.caption}
              </figcaption>
            </figure>
          )),
        )}
      </div>
    </div>
  );
}

export function AuraSection() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const el = videoRef.current;
    if (!section || !el || reduceMotion) return;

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
  }, [reduceMotion]);

  return (
    <section
      ref={sectionRef}
      id="aura"
      className="aura-section section-pad relative overflow-hidden border-t border-[var(--hairline)]"
      data-reduced-motion={reduceMotion ? "true" : undefined}
    >
      <SectionAtmosphere place="mid" soft />

      {/* Full-bleed ambient video — same language as hero: media + veil + stars */}
      <div className="aura-cosmos" aria-hidden="true">
        <Image
          src={AURA_VIDEO_POSTER}
          alt=""
          fill
          className={`aura-cosmos__img object-cover object-center ${
            reduceMotion ? "" : "aura-cosmos__img--underlay"
          }`}
          sizes="100vw"
          priority={false}
        />
        {!reduceMotion && (
          <video
            ref={videoRef}
            className="ambient-video aura-cosmos__video absolute inset-0 h-full w-full object-cover object-center"
            src={AURA_VIDEO_SRC}
            poster={AURA_VIDEO_POSTER}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
          />
        )}
        {/* Soften video ~30% without filter on <video> (Chromium decode) */}
        <div className="aura-cosmos__frost" />
        <div className="aura-cosmos__veil" />
        <div className="pointer-events-none absolute inset-0 z-[3]">
          <HeroStars enabled={!reduceMotion} />
        </div>
        <div className="aura-nebula z-[3]" />
      </div>

      <div className="container-page relative z-[1]">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-14">
          <Reveal className="min-w-0">
            <SectionHeading
              title="Диагностика Ауры"
              description="Увидеть свою ауру в цвете — спокойный снимок состояния, без лишней мистики."
              face="pacifico"
            />
            <div className="aura-actions mt-8 flex flex-wrap items-center gap-2 sm:gap-3 [&_.pressable]:whitespace-nowrap [&_.pressable]:!px-3.5 [&_.pressable]:!py-2.5 lg:[&_.pressable]:!px-4">
              <Button
                href="#services-aura"
                variant="solid"
                onClick={(e) => {
                  e.preventDefault();
                  if (window.location.hash !== "#services-aura") {
                    window.history.pushState(null, "", "#services-aura");
                  }
                  window.dispatchEvent(new Event("services:open-aura"));
                }}
              >
                Смотреть цены
              </Button>
              <Button href="#aura-why" variant="ghost">
                Самоосознание
              </Button>
              <Button href="#aura-diagnostics" variant="ghost">
                Как выглядит диагностика
              </Button>
              <Button href="#aura-certificate" variant="ghost">
                Сертификат соответствия
              </Button>
              <Button href="#certificates-aura" variant="ghost">
                Подарить сертификат
              </Button>
              <Button href="#booking" variant="ghost">
                Записаться
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.06} className="min-w-0">
            <div className="aura-figure relative mx-auto grid w-full max-w-xl grid-cols-[minmax(0,1.15fr)_minmax(0,0.95fr)] items-center gap-3 sm:gap-5 lg:ml-auto lg:mr-0 lg:max-w-none">
              <div className="relative min-w-0">
                <div className="aura-figure__glow" aria-hidden="true" />
                <div className="aura-figure__frame relative aspect-square overflow-hidden bg-void/40">
                  <Image
                    src="/images/products/aura-chakras.webp"
                    alt="Схема ауры: семь энергетических центров с обозначениями вдоль силуэта"
                    fill
                    className="aura-figure__img object-contain object-center p-1.5 sm:p-2.5"
                    sizes="(max-width:1024px) 55vw, 28rem"
                    priority={false}
                  />
                  <div className="aura-figure__sheen" aria-hidden="true" />
                </div>
              </div>

              <ul className="aura-legend grid min-w-0 grid-cols-1 gap-y-2.5 sm:gap-y-3">
                {CENTERS.map((c, i) => (
                  <li
                    key={c.id}
                    className="aura-legend__item flex min-w-0 items-center gap-2"
                    style={{ ["--aura-delay" as string]: `${80 + i * 55}ms` }}
                  >
                    <span
                      className="aura-legend__dot shrink-0"
                      style={{ background: c.tone }}
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-[0.8rem] leading-tight text-pearl sm:text-sm">
                        {c.name}
                      </span>
                      <span className="block truncate text-[0.68rem] leading-tight text-mist sm:text-xs">
                        {c.hint}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <div
          id="aura-process"
          className="mt-14 scroll-mt-[calc(var(--header-h)+0.75rem)] grid gap-4 border-t border-[var(--hairline)] pt-10 sm:grid-cols-3 sm:gap-5"
        >
          {BLOCKS.map((block, i) => (
            <Reveal
              key={block.title}
              delay={0.03 + i * 0.05}
              className="min-w-0 h-full"
            >
              <article className="process-outbound-glass aura-block block h-full w-full">
                <h3 className="display-marck text-xl text-pearl sm:text-2xl [text-shadow:0_1px_10px_rgba(0,0,0,0.65)]">
                  {block.title}
                </h3>
                <p className="process-outbound-cell-copy mt-3 text-pretty md:text-[0.95rem]">
                  {block.text}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        <div
          id="aura-certificate"
          className="aura-cert mt-14 scroll-mt-[calc(var(--header-h)+0.75rem)] border-t border-[var(--hairline)] pt-10"
        >
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-center lg:gap-12">
            <Reveal className="min-w-0 max-w-xl">
              <div className="process-outbound-glass block w-full">
                <h2 className="display-marck text-2xl text-pearl sm:text-3xl [text-shadow:0_1px_10px_rgba(0,0,0,0.65)]">
                  Сертификат соответствия
                </h2>
                <p className="process-outbound-cell-copy mt-4 text-pretty md:text-[0.95rem]">
                  Съёмка ауры идёт на аппарате «АУРАБУК» — устройство для регистрации
                  кожногальванической реакции. Есть сертификат соответствия системы
                  ГОСТ&nbsp;Р: можно открыть документ и убедиться сами.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-pearl/90 text-pretty md:text-[0.95rem] [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
                  Без скрытых «чудо-приборов» — измерительный прибор с официальным
                  документом.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.06} className="min-w-0">
              <figure className="aura-cert__frame mx-auto w-full max-w-md lg:ml-auto lg:mr-0 lg:max-w-none">
                <div className="aura-cert__well relative aspect-[620/877] overflow-hidden">
                  <Image
                    src="/images/aura/aura-gost-certificate.webp"
                    alt="Сертификат соответствия ГОСТ Р на аппарат АУРАБУК для регистрации кожногальванической реакции"
                    fill
                    className="object-contain object-center p-2 sm:p-3"
                    sizes="(max-width:1024px) 90vw, 26rem"
                    loading="lazy"
                  />
                </div>
                <figcaption className="aura-cert__caption">
                  ГОСТ&nbsp;Р · аппарат «АУРАБУК» · №&nbsp;POCC&nbsp;RU.MH05.H00532
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>

        <div
          id="aura-why"
          className="aura-why mt-14 scroll-mt-[calc(var(--header-h)+0.75rem)] border-t border-[var(--hairline)] pt-10"
        >
          <Reveal className="max-w-3xl">
            <div className="process-outbound-glass block w-full">
              <h2 className="display-marck text-2xl text-pearl sm:text-3xl [text-shadow:0_1px_10px_rgba(0,0,0,0.65)]">
                Зачем нужна фотография ауры?
              </h2>
              <p className="process-outbound-cell-copy mt-4 text-pretty md:text-[0.95rem]">
                Фотография ауры — способ лучше узнать себя: увидеть внутреннее
                состояние и особенности личности. Когда образ жизни и внешние
                обстоятельства расходятся с потребностями, появляется стресс и
                ощущение нереализованности — снимок ауры помогает заметить это
                вовремя.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-pearl/90 text-pretty md:text-[0.95rem] [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
                Инструмент самопознания: взглянуть на себя иначе и уделить
                внимание внутренней гармонии.
              </p>
            </div>
          </Reveal>
        </div>

        <div
          id="aura-diagnostics"
          className="mt-14 scroll-mt-[calc(var(--header-h)+0.75rem)] border-t border-[var(--hairline)] pt-10"
        >
          <Reveal>
            <div className="process-outbound-glass block w-full max-w-2xl">
              <h3 className="display-marck text-2xl text-pearl sm:text-3xl [text-shadow:0_1px_10px_rgba(0,0,0,0.65)]">
                Как выглядит диагностика
              </h3>
              <p className="process-outbound-cell-copy mt-3 text-pretty md:text-[0.95rem]">
                Датчики кисти и примеры отчётов с графиками — так выглядит сеанс
                фото ауры в студии.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06} className="mt-8">
            <AuraDiagnosticsCarousel />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
