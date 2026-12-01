"use client";

import Image from "next/image";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
  type TouchEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import type { GalleryItem } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";

/**
 * Fixed editorial rows for «Важно знать»:
 * 1) вопрос | эмоции
 * 2) видео линз | ответы про линзы
 * 3) арт | подготовка
 */
const INFO_ROWS: Array<[string] | [string, string]> = [
  ["eye-19", "eye-05"],
  ["info-lenses-video", "eye-11"],
  ["eye-22", "info-prepare"],
];

type InfoRow = {
  key: string;
  cards: GalleryItem[];
};

export function InfoHighlights({
  items,
  variant = "desktop",
}: {
  items: GalleryItem[];
  variant?: "desktop" | "mobile" | "tablet";
}) {
  const byId = useMemo(() => {
    const map = new Map<string, GalleryItem>();
    for (const item of items) map.set(item.id, item);
    return map;
  }, [items]);

  const rows = useMemo(() => {
    return INFO_ROWS.map((ids): InfoRow | null => {
      const cards = ids
        .map((id) => byId.get(id))
        .filter((item): item is GalleryItem => Boolean(item?.is_active));
      if (!cards.length) return null;
      return { key: ids.join("-"), cards };
    }).filter((row): row is InfoRow => Boolean(row));
  }, [byId]);

  if (!rows.length) return null;

  const isMobile = variant === "mobile";

  return (
    <section id="know" className="section-pad border-t border-[var(--hairline)]">
      <div className="container-page">
        <Reveal mode="once">
          <SectionHeading
            title="Важно знать"
            description="Ключевые ответы крупно и читаемо — не в мелкой сетке галереи."
          />
        </Reveal>

        <div className="mt-10 flex flex-col gap-10 md:gap-12">
          {rows.map(({ key, cards }) => (
            <Reveal key={key}>
              <div
                className={`grid gap-6 ${
                  isMobile || cards.length === 1
                    ? "grid-cols-1"
                    : "md:grid-cols-2"
                } ${cards.length === 1 ? "md:max-w-xl" : ""}`}
              >
                {cards.map((item) => (
                  <InfoCard
                    key={item.id}
                    item={item}
                    byId={byId}
                    isMobile={isMobile}
                  />
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function buildSlides(
  item: GalleryItem,
  byId: Map<string, GalleryItem>,
): GalleryItem[] {
  return [
    item,
    ...(item.carousel_ids ?? [])
      .map((id) => byId.get(id))
      .filter((s): s is GalleryItem => Boolean(s?.is_active)),
  ];
}

function InfoCard({
  item,
  byId,
  isMobile,
}: {
  item: GalleryItem;
  byId: Map<string, GalleryItem>;
  isMobile: boolean;
}) {
  const slides = useMemo(() => buildSlides(item, byId), [item, byId]);
  const [index, setIndex] = useState(0);
  const active = slides[index] ?? item;
  const multi = slides.length > 1;

  return (
    <article className="overflow-hidden border border-[var(--hairline)] bg-graphite/40">
      <div
        className={`relative bg-void ${
          isMobile ? "aspect-[4/5]" : "aspect-[4/5] sm:aspect-[5/6]"
        }`}
      >
        {multi ? (
          <InfoCarousel
            slides={slides}
            index={index}
            setIndex={setIndex}
            isMobile={isMobile}
          />
        ) : item.video_url ? (
          <InfoVideo
            src={item.video_url}
            poster={item.image_url}
            title={item.title}
            startDelayMs={item.video_start_delay_ms ?? 0}
          />
        ) : (
          <Image
            src={item.image_url}
            alt={item.title}
            fill
            className="object-contain object-center p-1 sm:p-2"
            sizes={isMobile ? "100vw" : "(max-width:1024px) 100vw, 50vw"}
            loading="lazy"
          />
        )}
      </div>
      <div className="border-t border-[var(--hairline)] bg-void/90 px-4 py-4 sm:px-5 sm:py-5">
        <h3 className="text-base text-pearl text-balance sm:text-lg">
          {active.title}
        </h3>
      </div>
    </article>
  );
}

function InfoCarousel({
  slides,
  index,
  setIndex,
  isMobile,
}: {
  slides: GalleryItem[];
  index: number;
  setIndex: Dispatch<SetStateAction<number>>;
  isMobile: boolean;
}) {
  const active = slides[index] ?? slides[0];
  const touchStartX = useRef<number | null>(null);

  const onTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start == null) return;
    const end = e.changedTouches[0]?.clientX;
    if (end == null) return;
    const delta = end - start;
    if (Math.abs(delta) < 48) return;
    if (delta < 0) {
      setIndex((i) => (i + 1) % slides.length);
    } else {
      setIndex((i) => (i - 1 + slides.length) % slides.length);
    }
  };

  return (
    <div
      className="absolute inset-0 touch-pan-y"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active.id}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
        >
          {active.video_url ? (
            <InfoVideo
              src={active.video_url}
              poster={active.image_url}
              title={active.title}
              startDelayMs={active.video_start_delay_ms ?? 0}
            />
          ) : (
            <Image
              src={active.image_url}
              alt={active.title}
              fill
              className="object-contain object-center p-1 sm:p-2"
              sizes={isMobile ? "100vw" : "(max-width:1024px) 100vw, 50vw"}
              loading="lazy"
            />
          )}
        </motion.div>
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-[2] flex items-center justify-center gap-2">
        {slides.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Слайд ${i + 1}`}
            aria-current={i === index}
            className={`pointer-events-auto h-1.5 rounded-full transition-all duration-200 focus-ring ${
              i === index ? "w-5 bg-pearl" : "w-1.5 bg-pearl/35 hover:bg-pearl/60"
            }`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>

      <div className={isMobile ? "hidden" : "contents"}>
        <button
          type="button"
          className="pressable focus-ring absolute left-2 top-1/2 z-[2] -translate-y-1/2 rounded-full border border-[var(--hairline)] bg-void/70 px-2.5 py-2 text-sm text-pearl backdrop-blur-sm"
          aria-label="Предыдущий слайд"
          onClick={() =>
            setIndex((i) => (i - 1 + slides.length) % slides.length)
          }
        >
          ‹
        </button>
        <button
          type="button"
          className="pressable focus-ring absolute right-2 top-1/2 z-[2] -translate-y-1/2 rounded-full border border-[var(--hairline)] bg-void/70 px-2.5 py-2 text-sm text-pearl backdrop-blur-sm"
          aria-label="Следующий слайд"
          onClick={() => setIndex((i) => (i + 1) % slides.length)}
        >
          ›
        </button>
      </div>
    </div>
  );
}

function InfoVideo({
  src,
  poster,
  title,
  startDelayMs,
}: {
  src: string;
  poster: string;
  title: string;
  startDelayMs: number;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const clearTimer = () => {
      if (timer != null) {
        clearTimeout(timer);
        timer = null;
      }
    };

    const playAfterDelay = () => {
      clearTimer();
      if (cancelled) return;
      el.pause();
      try {
        el.currentTime = 0;
      } catch {
        /* ignore seek before ready */
      }
      timer = setTimeout(() => {
        if (cancelled) return;
        el.play().catch(() => undefined);
      }, startDelayMs);
    };

    const onEnded = () => {
      playAfterDelay();
    };

    el.loop = false;
    el.addEventListener("ended", onEnded);

    if (el.readyState >= 1) {
      playAfterDelay();
    } else {
      const onLoaded = () => playAfterDelay();
      el.addEventListener("loadedmetadata", onLoaded, { once: true });
    }

    return () => {
      cancelled = true;
      clearTimer();
      el.removeEventListener("ended", onEnded);
      el.pause();
    };
  }, [src, startDelayMs]);

  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-contain object-center p-1 sm:p-2"
      src={src}
      poster={poster}
      muted
      playsInline
      preload="metadata"
      aria-label={title}
    />
  );
}
