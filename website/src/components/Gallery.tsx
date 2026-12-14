"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { GalleryCategory, GalleryItem } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { bindAmbientAutoplay } from "@/lib/autoplay-video";

function tileSizeClass(index: number) {
  const rhythm = index % 3;
  if (rhythm === 0) return "gallery-tile--tall";
  if (rhythm === 1) return "gallery-tile--mid";
  return "gallery-tile--short";
}

const filters: { id: GalleryCategory; label: string }[] = [
  { id: "individual", label: "Макро" },
  { id: "pair", label: "Парные" },
  { id: "family", label: "Семейные" },
  { id: "products", label: "Продукты" },
  { id: "kids", label: "Детские" },
  { id: "all", label: "Все" },
];

const VIDEO_SRC = "/videos/concept-orbit-hq.mp4";
const POSTER_SRC = "/videos/gallery-orbit-poster.jpg";

export function Gallery({
  items,
  variant = "desktop",
}: {
  items: GalleryItem[];
  variant?: "desktop" | "mobile" | "tablet";
}) {
  const [filter, setFilter] = useState<GalleryCategory>("individual");
  const [active, setActive] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const preferReduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isMobile = variant === "mobile";

  const galleryItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.is_active &&
          item.placement !== "info" &&
          item.category !== "info",
      ),
    [items],
  );

  const visible = useMemo(
    () =>
      galleryItems
        .filter((item) =>
          filter === "all" ? true : item.category === filter,
        )
        .sort((a, b) => a.sort_order - b.sort_order),
    [galleryItems, filter],
  );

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
      when: () => inView && active === null,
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
  }, [reducedMotion, active]);

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight")
        setActive((i) => (i === null ? i : (i + 1) % visible.length));
      if (e.key === "ArrowLeft")
        setActive((i) =>
          i === null ? i : (i - 1 + visible.length) % visible.length,
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, visible.length]);

  useEffect(() => {
    document.body.style.overflow = active !== null ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [active]);

  return (
    <section
      ref={sectionRef}
      id="gallery"
      className="process-outbound gallery-orbit relative overflow-hidden border-t border-[var(--hairline)]"
      data-orbit-paused={
        active !== null || reducedMotion || preferReduce ? "true" : undefined
      }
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
            className="ambient-video process-outbound-media"
            src={VIDEO_SRC}
            poster={POSTER_SRC}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
        )}
        <div className="process-outbound-frost" />
        <div className="process-outbound-scrim pointer-events-none absolute inset-0" />
      </div>

      <SectionAtmosphere place="start" soft />

      <div className="process-outbound-content section-pad relative z-10">
        <div className="container-page">
          <Reveal>
            <div className="process-outbound-glass gallery-heading-bar">
              <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-x-6 md:gap-y-4">
                <SectionHeading
                  className="min-w-0 max-w-md"
                  title="Галерея"
                  description="Макро, пары, семья, дети, объекты."
                />
                <div
                  className={`flex gap-2 ${
                    isMobile
                      ? "max-w-full shrink-0 overflow-x-auto overscroll-x-contain pb-1 scrollbar-none [touch-action:pan-x_pan-y]"
                      : "min-w-0 flex-wrap"
                  }`}
                >
                  {filters.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilter(f.id)}
                      className={`pressable shrink-0 rounded-full transition-colors duration-200 ease-[var(--ease-out)] focus-ring ${
                        isMobile
                          ? "min-h-11 px-3.5 py-2 text-xs"
                          : "px-4 py-2 text-sm"
                      } ${
                        filter === f.id
                          ? "btn-solid"
                          : "chip-idle border border-white/25 bg-transparent text-mist"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <div
            key={filter}
            className={`gallery-marquee ${isMobile ? "mt-6" : "mt-10"}`}
            data-loop={visible.length > 1 ? "true" : "false"}
            data-paused={
              active !== null ||
              preferReduce ||
              reducedMotion ||
              visible.length <= 1
                ? "true"
                : undefined
            }
            onPointerDown={(e) => {
              if (e.pointerType === "touch" && visible.length > 1) {
                e.currentTarget.setAttribute("data-paused", "true");
              }
            }}
            onPointerUp={(e) => {
              if (
                e.pointerType === "touch" &&
                visible.length > 1 &&
                active === null &&
                !preferReduce &&
                !reducedMotion
              ) {
                e.currentTarget.removeAttribute("data-paused");
              }
            }}
            onPointerCancel={(e) => {
              if (
                e.pointerType === "touch" &&
                visible.length > 1 &&
                active === null &&
                !preferReduce &&
                !reducedMotion
              ) {
                e.currentTarget.removeAttribute("data-paused");
              }
            }}
          >
            <div className="gallery-marquee-track">
              {(visible.length > 1 ? [0, 1] : [0]).flatMap((copy) =>
                visible.map((item, index) => (
                  <button
                    key={`${copy}-${item.id}`}
                    type="button"
                    onClick={() => setActive(index)}
                    className={`gallery-tile gallery-frame group relative shrink-0 focus-ring ${tileSizeClass(index)} ${
                      isMobile ? "gallery-tile--mobile" : ""
                    }`}
                    tabIndex={copy === 0 ? 0 : -1}
                    aria-hidden={copy === 1 ? true : undefined}
                  >
                    <span className="gallery-frame__well">
                      <Image
                        src={item.preview_url}
                        alt={copy === 0 ? item.title : ""}
                        fill
                        className="gallery-tile-media"
                        sizes={
                          isMobile
                            ? "(max-width:768px) 70vw, 420px"
                            : "(max-width:1100px) 50vw, 640px"
                        }
                        quality={90}
                        unoptimized
                        loading="lazy"
                        draggable={false}
                      />
                    </span>
                    <span className="gallery-frame__caption pointer-events-none">
                      <span className="block text-left text-xs text-pearl drop-shadow-[0_1px_8px_rgba(0,0,0,0.85)] md:text-sm">
                        {item.title}
                      </span>
                    </span>
                  </button>
                )),
              )}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {active !== null && visible[active] && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={visible[active].title}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-void/95 p-4 [overscroll-behavior:contain]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: preferReduce ? 0.12 : 0.22,
              ease: [0.23, 1, 0.32, 1],
            }}
            onClick={() => setActive(null)}
          >
            <button
              type="button"
              className="absolute right-4 top-4 z-10 rounded-full border border-[var(--hairline)] bg-void/80 px-4 py-2 text-sm text-pearl focus-ring"
              onClick={() => setActive(null)}
            >
              Закрыть
            </button>
            <button
              type="button"
              aria-label="Предыдущее фото"
              className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-[var(--hairline)] bg-void/80 px-3 py-3 text-sm text-pearl focus-ring md:left-6"
              onClick={(e) => {
                e.stopPropagation();
                setActive((i) =>
                  i === null ? i : (i - 1 + visible.length) % visible.length,
                );
              }}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Следующее фото"
              className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-[var(--hairline)] bg-void/80 px-3 py-3 text-sm text-pearl focus-ring md:right-6"
              onClick={(e) => {
                e.stopPropagation();
                setActive((i) => (i === null ? i : (i + 1) % visible.length));
              }}
            >
              →
            </button>
            <motion.div
              key={visible[active].id}
              initial={
                preferReduce
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.97 }
              }
              animate={{ opacity: 1, scale: 1 }}
              exit={{
                opacity: 0,
                ...(preferReduce ? {} : { scale: 0.97 }),
                transition: {
                  duration: preferReduce ? 0.1 : 0.18,
                  ease: [0.23, 1, 0.32, 1],
                },
              }}
              transition={{
                duration: preferReduce ? 0.12 : 0.22,
                ease: [0.23, 1, 0.32, 1],
              }}
              className="relative flex max-h-[90vh] max-w-[92vw] flex-col"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => {
                const t = e.changedTouches[0];
                (e.currentTarget as HTMLElement).dataset.tx = String(t.clientX);
              }}
              onTouchEnd={(e) => {
                const start = Number(
                  (e.currentTarget as HTMLElement).dataset.tx || 0,
                );
                const dx = e.changedTouches[0].clientX - start;
                if (Math.abs(dx) < 50) return;
                setActive((i) => {
                  if (i === null) return i;
                  return dx < 0
                    ? (i + 1) % visible.length
                    : (i - 1 + visible.length) % visible.length;
                });
              }}
            >
              <div className="gallery-lightbox-frame">
                <Image
                  src={visible[active].image_url}
                  alt={visible[active].title}
                  width={visible[active].width}
                  height={visible[active].height}
                  className="max-h-[72vh] w-auto object-contain"
                  sizes="92vw"
                  priority
                />
              </div>
              <p className="mt-4 rounded-full border border-[var(--hairline)] bg-void/90 px-5 py-3 text-center text-sm text-pearl sm:text-base">
                {visible[active].title}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
