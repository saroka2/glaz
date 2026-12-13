"use client";

import Image from "next/image";
import { useReducedMotion } from "motion/react";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/Button";

const BLOCKS = [
  {
    title: "Что это",
    text: "Снимок вашего поля в цвете: ореол вокруг портрета. Цвет, форма и размер отражают состояние «здесь и сейчас» — не макро радужки, а отдельный взгляд на себя.",
  },
  {
    title: "Как проходит",
    text: "Короткий сеанс в студии. Снимаем одно или два фото с интервалом, если нужна динамика. Дальше — графики и отчёт той глубины, которую выберете.",
  },
  {
    title: "Что получите",
    text: "Портрет с ореолом, биоданные на графиках. По желанию — письменный разбор или комментарий специалиста. Тарифы — в блоке цен.",
  },
] as const;

const WHY_POINTS = [
  {
    title: "Понять себя",
    text: "Особенности личности, темперамент и текущее внутреннее состояние.",
  },
  {
    title: "Эмоциональный фон",
    text: "Связь настроения с общим самочувствием.",
  },
  {
    title: "Влияние среды",
    text: "Как окружение сказывается на физическом, эмоциональном и энергетическом состоянии.",
  },
  {
    title: "Отслеживать изменения",
    text: "После практик, йоги и других расслабляющих процедур.",
  },
  {
    title: "Осознанность",
    text: "Лучше замечать эмоции и мягче ими управлять.",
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
    caption: "Отчёт: поле и энергия",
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

export function AuraSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="aura"
      className="aura-section section-pad relative overflow-hidden border-t border-[var(--hairline)]"
      data-reduced-motion={reduceMotion ? "true" : undefined}
    >
      <SectionAtmosphere place="mid" />

      {/* Cosmos plate */}
      <div className="aura-cosmos" aria-hidden="true">
        <Image
          src="/images/atmosphere/aura-cosmos.webp"
          alt=""
          fill
          className="aura-cosmos__img object-cover object-center"
          sizes="100vw"
          priority={false}
        />
        <div className="aura-cosmos__veil" />
        <div className="aura-stars aura-stars--a" />
        <div className="aura-stars aura-stars--b" />
        <div className="aura-nebula" />
      </div>

      <div className="container-page relative z-[1]">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-14">
          <Reveal>
            <SectionHeading
              title="Диагностика ауры"
              description="Увидеть своё поле в цвете — спокойный снимок состояния, без лишней мистики."
              face="pacifico"
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="#services-aura" variant="solid">
                Смотреть цены
              </Button>
              <Button href="#aura-why" variant="ghost">
                Зачем это
              </Button>
              <Button href="#aura-diagnostics" variant="ghost">
                Как выглядит диагностика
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
            <div className="aura-figure relative mx-auto w-full max-w-lg lg:ml-auto lg:mr-0">
              <div className="aura-figure__glow" aria-hidden="true" />
              <div className="aura-figure__frame relative aspect-square overflow-hidden bg-void/40">
                <Image
                  src="/images/products/aura-chakras.webp"
                  alt="Схема ауры: семь энергетических центров с обозначениями вдоль силуэта"
                  fill
                  className="aura-figure__img object-contain object-center p-2 sm:p-3"
                  sizes="(max-width:1024px) 100vw, 32rem"
                  priority={false}
                />
                <div className="aura-figure__sheen" aria-hidden="true" />
              </div>

              <ul className="aura-legend mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                {CENTERS.map((c, i) => (
                  <li
                    key={c.id}
                    className="aura-legend__item flex min-w-0 items-center gap-2"
                    style={{ ["--aura-delay" as string]: `${80 + i * 70}ms` }}
                  >
                    <span
                      className="aura-legend__dot shrink-0"
                      style={{ background: c.tone }}
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-pearl">
                        {c.name}
                      </span>
                      <span className="block truncate text-xs text-mist">
                        {c.hint}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-8 border-t border-[var(--hairline)] pt-10 sm:grid-cols-3 sm:gap-10">
          {BLOCKS.map((block, i) => (
            <Reveal
              key={block.title}
              delay={0.03 + i * 0.05}
              as="article"
              className="aura-block"
            >
              <h3 className="display-marck text-xl text-pearl sm:text-2xl">
                {block.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-mist text-pretty md:text-[0.95rem]">
                {block.text}
              </p>
            </Reveal>
          ))}
        </div>

        <div
          id="aura-why"
          className="aura-why mt-14 scroll-mt-[calc(var(--header-h)+0.75rem)] border-t border-[var(--hairline)] pt-10"
        >
          <Reveal className="max-w-3xl">
            <h2 className="display-marck text-2xl text-pearl sm:text-3xl">
              Зачем нужна фотография ауры?
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-mist text-pretty md:text-[0.95rem]">
              Фотография ауры — способ лучше узнать себя: увидеть внутреннее
              состояние и особенности личности. Когда образ жизни и внешние
              обстоятельства расходятся с потребностями, появляется стресс и
              ощущение нереализованности — снимок поля помогает заметить это
              вовремя.
            </p>
          </Reveal>

          <ol className="aura-why__list mt-8 max-w-3xl">
            {WHY_POINTS.map((point, i) => (
              <Reveal
                key={point.title}
                delay={0.03 + i * 0.04}
                as="li"
                className="aura-why__item"
              >
                <span className="aura-why__num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-medium text-pearl sm:text-[1.05rem]">
                    {point.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-mist text-pretty md:text-[0.95rem]">
                    {point.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal delay={0.24} className="mt-8 max-w-3xl">
            <p className="text-sm leading-relaxed text-pearl/85 text-pretty md:text-[0.95rem]">
              Инструмент самопознания: взглянуть на себя иначе и уделить
              внимание внутренней гармонии.
            </p>
          </Reveal>
        </div>

        <div
          id="aura-diagnostics"
          className="mt-14 scroll-mt-[calc(var(--header-h)+0.75rem)] border-t border-[var(--hairline)] pt-10"
        >
          <Reveal>
            <h3 className="display-marck text-2xl text-pearl sm:text-3xl">
              Как выглядит диагностика
            </h3>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mist md:text-[0.95rem]">
              Датчики кисти и примеры отчётов с графиками — так выглядит сеанс
              фото ауры в студии.
            </p>
          </Reveal>

          <ul className="mt-8 grid gap-5 sm:grid-cols-3 sm:gap-6">
            {DIAGNOSTICS.map((item, i) => (
              <Reveal key={item.src} delay={0.04 + i * 0.05} as="li">
                <figure className="aura-diag">
                  <div className="aura-diag__frame relative aspect-[4/5] overflow-hidden bg-void/50">
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      className="object-contain object-center p-2 sm:p-3"
                      sizes="(max-width:640px) 100vw, 33vw"
                    />
                  </div>
                  <figcaption className="mt-3 text-sm text-mist">
                    {item.caption}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
