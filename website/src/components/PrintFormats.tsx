"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";

const FORMATS = [
  {
    id: "a6",
    label: "A6",
    width: "11 см",
    height: "15 см",
    src: "/images/products/format-a6-card.webp",
  },
  {
    id: "a5",
    label: "A5",
    width: "15 см",
    height: "20 см",
    src: "/images/products/format-a5.webp",
  },
  {
    id: "a4",
    label: "A4",
    width: "21 см",
    height: "29 см",
    src: "/images/products/format-a4.webp",
  },
  {
    id: "a3",
    label: "A3",
    width: "30 см",
    height: "42 см",
    src: "/images/products/format-a3.webp",
  },
  {
    id: "polaroid",
    label: "Полароид",
    width: "10 см",
    height: "15 см",
    src: "/images/products/format-polaroid.webp",
  },
  {
    id: "square",
    label: "Квадрат",
    width: "21 см",
    height: "21 см",
    src: "/images/products/format-square.webp",
  },
  {
    id: "passport",
    label: "Паспорт",
    width: "35 мм",
    height: "45 мм",
    src: "/images/products/format-passport.jpg",
  },
] as const;

/** Print size guide — snap carousel, one format at a time on mobile. */
export function PrintFormats() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const syncIndex = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const cards = el.querySelectorAll<HTMLElement>("[data-format-card]");
    if (!cards.length) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    cards.forEach((card, i) => {
      const center = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(center - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    setIndex(best);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    syncIndex();
    el.addEventListener("scroll", syncIndex, { passive: true });
    return () => el.removeEventListener("scroll", syncIndex);
  }, [syncIndex]);

  function scrollTo(i: number) {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelectorAll<HTMLElement>("[data-format-card]")[i];
    card?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }

  function step(dir: -1 | 1) {
    scrollTo(Math.max(0, Math.min(FORMATS.length - 1, index + dir)));
  }

  return (
    <section
      id="formats"
      className="section-pad relative overflow-hidden border-t border-[var(--hairline)]"
    >
      <SectionAtmosphere place="end" />
      <div className="container-page relative z-[1]">
        <Reveal mode="once">
          <SectionHeading
            title="Форматы печати"
            description="Если фото на бумаге — сначала выберите размер. Ниже — наглядные форматы студии."
          />
        </Reveal>

        <div className="relative mt-10 overflow-x-clip">
          <div
            ref={scrollerRef}
            className="format-carousel flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden py-8 -my-6 scrollbar-none md:gap-6"
            tabIndex={0}
            aria-roledescription="carousel"
            aria-label="Форматы печати"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                step(1);
              }
              if (e.key === "ArrowLeft") {
                e.preventDefault();
                step(-1);
              }
            }}
          >
            {/* Side spacers so first/last can center on mobile */}
            <div className="w-[8%] shrink-0 snap-none md:w-[12%]" aria-hidden />
            {FORMATS.map((f, i) => (
              <Reveal
                key={f.id}
                as="article"
                delay={Math.min(i, 5) * 0.06}
                data-format-card
                aria-label={`${f.label}, ${f.width} × ${f.height}`}
                aria-current={index === i ? "true" : undefined}
                className="format-card relative w-[68%] max-w-sm shrink-0 snap-center overflow-hidden rounded-sm border border-[var(--hairline)] bg-graphite sm:w-[52%] md:w-[38%] lg:w-[30%]"
              >
                <div className="media-frame format-media-frame">
                  <Image
                    src={f.src}
                    alt={`${f.label} — ${f.width} × ${f.height}`}
                    fill
                    className="object-cover object-center"
                    sizes="(max-width:768px) 46vw, 30vw"
                  />
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-[var(--hairline)] px-4 py-3">
                  <p className="text-pearl text-lg">{f.label}</p>
                  <p className="text-sm text-mist tabular-nums">
                    {f.width} × {f.height}
                  </p>
                </div>
              </Reveal>
            ))}
            <div className="w-[8%] shrink-0 snap-none md:w-[12%]" aria-hidden />
          </div>

          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="flex gap-2" role="tablist" aria-label="Слайды форматов">
              {FORMATS.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={index === i}
                  aria-label={`Показать ${f.label}`}
                  onClick={() => scrollTo(i)}
                  className={`h-2.5 rounded-full transition-[width,background-color] duration-200 ease-[var(--ease-out)] focus-ring ${
                    index === i
                      ? "w-7 bg-amber"
                      : "w-2.5 bg-pearl/25 hover:bg-pearl/45"
                  }`}
                />
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => step(-1)}
                disabled={index === 0}
                className="pressable focus-ring min-h-11 min-w-11 rounded-full border border-[var(--hairline)] text-pearl disabled:opacity-35"
                aria-label="Предыдущий формат"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                disabled={index === FORMATS.length - 1}
                className="pressable focus-ring min-h-11 min-w-11 rounded-full border border-[var(--hairline)] text-pearl disabled:opacity-35"
                aria-label="Следующий формат"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
