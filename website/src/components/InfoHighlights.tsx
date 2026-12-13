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
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { GalleryItem } from "@/lib/types";
import { useCity } from "@/context/CityContext";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { prepareAmbientVideo } from "@/lib/autoplay-video";

/** Titles that are file/eye placeholders — never as visible captions. */
function isTechnicalTitle(title: string) {
  const t = title.trim();
  return (
    /^радужка\s*\d+/i.test(t) ||
    /^eye[-_\s]?\d+/i.test(t) ||
    /^img[-_\s]?\d+/i.test(t)
  );
}

function coverAlt(item: GalleryItem) {
  if (!item.title || isTechnicalTitle(item.title)) {
    return "Информационный слайд студии";
  }
  return item.title;
}

const PRICE_CARD_ID = "info-price-includes";

const PRICE_COPY = {
  tyumen: {
    lead: "Тюмень: в съёмку обычно входит печать выбранного формата.",
    extras: "Рамка, полароид, сувениры и файл — отдельно.",
    note: null as string | null,
  },
  ekb: {
    lead: "Екатеринбург: в съёмку обычно входит печать выбранного формата.",
    extras: "Рамка, полароид, сувениры и файл — отдельно.",
    note: null as string | null,
  },
} as const;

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
    <section
      id="know"
      className="section-pad relative overflow-hidden border-t border-[var(--hairline)]"
    >
      <SectionAtmosphere place="end" />
      <div className="container-page relative z-[1]">
        <Reveal>
          <SectionHeading
            title="Важно знать"
            description="Линзы, дети, подготовка — коротко перед записью."
          />
        </Reveal>

        <div
          className={`mt-10 flex flex-col md:gap-12 ${
            isMobile ? "info-highlights-gap gap-5" : "gap-10"
          }`}
        >
          {rows.map(({ key, cards }) => (
            <Reveal key={key}>
              <div
                className={`grid ${
                  cards.length === 1
                    ? "grid-cols-1 gap-4 md:max-w-xl md:gap-6"
                    : "grid-cols-2 gap-3 sm:gap-4 md:gap-6"
                }`}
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
  const label = coverAlt(active);

  return (
    <article
      className="overflow-hidden bg-void"
      aria-label={label}
    >
      <div
        className={`media-frame info-media-frame isolate ${
          isMobile ? "" : "sm:aspect-[5/6]"
        }`}
      >
        {multi ? (
          <InfoCarousel
            slides={slides}
            index={index}
            setIndex={setIndex}
            isMobile={isMobile}
          />
        ) : item.id === PRICE_CARD_ID ? (
          <PriceIncludesPanel />
        ) : item.video_url ? (
          <InfoVideo
            src={item.video_url}
            poster={item.image_url}
            title={label}
            startDelayMs={item.video_start_delay_ms ?? 0}
          />
        ) : (
          <InfoCoverImage item={item} isMobile={isMobile} />
        )}
      </div>
    </article>
  );
}

/** Full-bleed still — text lives on the artwork, not in a footer. */
function InfoCoverImage({
  item,
  isMobile,
}: {
  item: GalleryItem;
  isMobile: boolean;
}) {
  // Portrait editorial covers keep the top (headlines); square macros stay centered.
  // Mild zoom crops baked rounded-card margins in assets like eye-31 / eye-11.
  const portraitBias = item.height / Math.max(item.width, 1) >= 1.15;
  return (
    <Image
      src={item.image_url}
      alt={coverAlt(item)}
      fill
      className={`object-cover ${portraitBias ? "object-top" : "object-center"}`}
      style={{ transform: "scale(1.12)" }}
      sizes="(max-width:768px) 48vw, (max-width:1024px) 50vw, 50vw"
      loading="lazy"
    />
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
  const reduceMotion = useReducedMotion();
  const fadeMs = reduceMotion ? 0 : 0.22;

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
          transition={{ duration: fadeMs, ease: [0.23, 1, 0.32, 1] }}
        >
          {active.id === PRICE_CARD_ID ? (
            <PriceIncludesPanel />
          ) : active.video_url ? (
            <InfoVideo
              src={active.video_url}
              poster={active.image_url}
              title={coverAlt(active)}
              startDelayMs={active.video_start_delay_ms ?? 0}
            />
          ) : (
            <InfoCoverImage item={active} isMobile={isMobile} />
          )}
        </motion.div>
      </AnimatePresence>

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-16 bg-gradient-to-t from-void/50 to-transparent"
        aria-hidden
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-[2] flex items-center justify-center gap-2">
        {slides.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Слайд ${i + 1}`}
            aria-current={i === index}
            className={`pointer-events-auto h-1.5 rounded-full transition-[width,background-color] duration-200 ease-[var(--ease-out)] focus-ring ${
              i === index ? "w-5 bg-pearl" : "w-1.5 bg-pearl/35"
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

function PriceIncludesPanel() {
  const { cityId } = useCity();
  const copy = cityId === "tyumen" ? PRICE_COPY.tyumen : PRICE_COPY.ekb;

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0c0d10]">
      {/* Soft iris watermark — same vibe as studio info cards */}
      <div
        className="pointer-events-none absolute -right-[18%] top-[12%] h-[78%] w-[78%] opacity-[0.28]"
        aria-hidden
        style={{
          backgroundImage: "url(/images/eyes/gallery/eye-04.webp)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          maskImage: "radial-gradient(circle at 45% 45%, black 0%, transparent 72%)",
          WebkitMaskImage:
            "radial-gradient(circle at 45% 45%, black 0%, transparent 72%)",
        }}
      />
      <div className="relative z-[1] flex h-full flex-col justify-center px-7 py-10 sm:px-9 sm:py-12">
        <h4 className="text-[1.35rem] font-medium leading-tight text-pearl sm:text-[1.55rem]">
          Что входит в цену
        </h4>
        <span className="mt-3 block h-px w-12 bg-pearl/45" aria-hidden />
        <div className="mt-7 space-y-5 text-[0.98rem] leading-relaxed text-pearl/95 sm:text-[1.05rem]">
          <p>{copy.lead}</p>
          <p>{copy.extras}</p>
          {copy.note ? <p>{copy.note}</p> : null}
        </div>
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

    prepareAmbientVideo(el);
    el.loop = false;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let started = false;

    const clearTimer = () => {
      if (timer != null) {
        clearTimeout(timer);
        timer = null;
      }
    };

    const playNow = () => {
      if (cancelled) return;
      prepareAmbientVideo(el);
      void el.play().catch(() => undefined);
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
        started = true;
        playNow();
      }, startDelayMs);
    };

    const onEnded = () => {
      playAfterDelay();
    };

    const unlock = () => {
      if (cancelled) return;
      if (!started) {
        clearTimer();
        started = true;
        playNow();
        return;
      }
      if (el.paused) playNow();
    };

    el.addEventListener("ended", onEnded);

    const unlockEvents = ["pointerdown", "touchstart", "keydown", "click"] as const;
    for (const evt of unlockEvents) {
      window.addEventListener(evt, unlock, { passive: true });
    }
    document.addEventListener("visibilitychange", unlock);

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
      for (const evt of unlockEvents) {
        window.removeEventListener(evt, unlock);
      }
      document.removeEventListener("visibilitychange", unlock);
      el.pause();
    };
  }, [src, startDelayMs]);

  return (
    <video
      ref={ref}
      className="ambient-video absolute inset-0 h-full w-full object-contain object-center"
      src={src}
      poster={poster}
      muted
      playsInline
      autoPlay
      preload="metadata"
      aria-label={title}
    />
  );
}
