"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { GalleryCategory, GalleryItem } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";

const filters: { id: GalleryCategory; label: string }[] = [
  { id: "individual", label: "Макро" },
  { id: "pair", label: "Парные" },
  { id: "family", label: "Семейные" },
  { id: "products", label: "Продукты" },
  { id: "kids", label: "Детские" },
  { id: "all", label: "Все" },
];

export function Gallery({
  items,
  variant = "desktop",
}: {
  items: GalleryItem[];
  variant?: "desktop" | "mobile" | "tablet";
}) {
  const [filter, setFilter] = useState<GalleryCategory>("all");
  const [active, setActive] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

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
    const el = videoRef.current;
    if (!el || reducedMotion) return;
    el.muted = true;
    el.volume = 0;
    el.loop = true;
    const play = () => {
      el.play().catch(() => undefined);
    };
    if (el.readyState >= 2) play();
    else el.addEventListener("loadeddata", play, { once: true });

    const onVis = () => {
      if (document.visibilityState === "visible" && active === null) play();
      else el.pause();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [reducedMotion, active]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || reducedMotion) return;
    if (active !== null) el.pause();
    else el.play().catch(() => undefined);
  }, [active, reducedMotion]);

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
      id="gallery"
      className="relative overflow-hidden border-t border-[var(--hairline)]"
    >
      {/* Orbit eye video — from Concept template, behind «Вселенная взглядов» */}
      <div className="absolute inset-0" aria-hidden>
        <div className="gallery-orbit absolute inset-0">
          {reducedMotion ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/videos/concept-orbit-frame.jpg"
              alt=""
              className="gallery-orbit-media"
            />
          ) : (
            <video
              ref={videoRef}
              className="gallery-orbit-media"
              src="/videos/concept-orbit-hq.mp4"
              muted
              loop
              playsInline
              autoPlay
              preload="metadata"
              poster="/videos/concept-orbit-frame.jpg"
            />
          )}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: [
                /* Soft dissolve — no hard frame; leave center clear for both pupils */
                "radial-gradient(ellipse 70% 62% at 50% 48%, transparent 0%, transparent 42%, rgba(7,8,10,0.45) 68%, rgba(7,8,10,0.92) 100%)",
                "linear-gradient(to top, rgba(7,8,10,0.96) 0%, rgba(7,8,10,0.5) 16%, transparent 40%)",
                "linear-gradient(to bottom, rgba(7,8,10,0.7) 0%, transparent 22%)",
                "linear-gradient(to right, rgba(7,8,10,0.55) 0%, transparent 18%, transparent 82%, rgba(7,8,10,0.55) 100%)",
              ].join(","),
            }}
          />
        </div>
      </div>

      <div className="section-pad relative z-10">
        <div className="container-page">
          <Reveal mode="once">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <SectionHeading
                className="[&_p]:text-pearl/90 [&_p]:[text-shadow:0_1px_18px_rgba(0,0,0,0.8)]"
                titleClassName="[text-shadow:0_2px_28px_rgba(0,0,0,0.85),0_0_48px_rgba(0,0,0,0.45)]"
                title="Вселенная взглядов"
                description="Работы по смыслу: макро, пары, семья, дети и готовые объекты."
              />
              <div
                className={`flex gap-2 ${
                  variant === "mobile"
                    ? "max-w-full overflow-x-auto overscroll-x-contain pb-1 scrollbar-none [touch-action:pan-x_pan-y]"
                    : "flex-wrap"
                }`}
              >
                {filters.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`pressable shrink-0 rounded-full transition-colors duration-200 ease-[var(--ease-out)] focus-ring ${
                      variant === "mobile"
                        ? "min-h-11 px-3.5 py-2 text-xs"
                        : "px-4 py-2 text-sm"
                    } ${
                      filter === f.id
                        ? "btn-solid"
                        : "chip-idle border border-[var(--hairline)] bg-void/55 text-mist backdrop-blur-[2px]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          <div
            className={`gallery-marquee ${variant === "mobile" ? "mt-8" : "mt-10"}`}
            data-paused={active !== null ? "true" : undefined}
          >
            <div className="gallery-marquee-track">
              {[0, 1].flatMap((copy) =>
                visible.map((item, index) => {
                  const rhythm = index % 3;
                  const sizeClass =
                    rhythm === 0
                      ? "gallery-tile--tall"
                      : rhythm === 1
                        ? "gallery-tile--mid"
                        : "gallery-tile--short";

                  return (
                    <button
                      key={`${copy}-${item.id}`}
                      type="button"
                      onClick={() => setActive(index)}
                      className={`gallery-tile group relative shrink-0 overflow-hidden bg-graphite focus-ring ${sizeClass}`}
                      tabIndex={copy === 0 ? 0 : -1}
                      aria-hidden={copy === 1 ? true : undefined}
                    >
                      <Image
                        src={item.thumbnail_url}
                        alt={copy === 0 ? item.title : ""}
                        width={item.width}
                        height={item.height}
                        className="gallery-tile-media"
                        sizes={
                          variant === "mobile"
                            ? "(max-width:768px) 42vw, 240px"
                            : "(max-width:1100px) 28vw, 260px"
                        }
                        loading="lazy"
                        draggable={false}
                      />
                      <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-void via-void/75 to-transparent px-3 pb-3 pt-12 opacity-100 md:opacity-0 md:transition-[opacity] md:duration-250 md:ease-[var(--ease-out)] md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
                        <span className="block text-left text-sm text-pearl drop-shadow-[0_1px_8px_rgba(0,0,0,0.85)]">
                          {item.title}
                        </span>
                      </span>
                    </button>
                  );
                }),
              )}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {active !== null && visible[active] && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-void/95 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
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
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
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
              <Image
                src={visible[active].image_url}
                alt={visible[active].title}
                width={visible[active].width}
                height={visible[active].height}
                className="max-h-[78vh] w-auto object-contain"
                sizes="92vw"
                priority
              />
              <p className="mt-4 rounded-sm bg-void/90 px-4 py-3 text-center text-sm text-pearl sm:text-base">
                {visible[active].title}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
