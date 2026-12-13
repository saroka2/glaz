"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCity } from "@/context/CityContext";
import type { ReviewItem, ReviewsConfig } from "@/lib/types";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/Button";

const INITIAL_COUNT = 6;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

function formatReviewDate(value?: string | null) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

function Stars({ rating }: { rating: number }) {
  const full = Math.round(Math.min(5, Math.max(0, rating)));
  return (
    <span className="inline-flex gap-0.5 text-amber" aria-label={`${rating} из 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} aria-hidden="true" className={i < full ? "opacity-100" : "opacity-25"}>
          ★
        </span>
      ))}
    </span>
  );
}

function ReviewCard({ item }: { item: ReviewItem }) {
  const dateLabel = formatReviewDate(item.date);
  return (
    <article className="flex min-w-0 flex-col border border-[var(--hairline)] bg-void/30 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Stars rating={item.rating} />
        {dateLabel ? (
          <time className="text-xs text-mist tabular-nums" dateTime={item.date ?? undefined}>
            {dateLabel}
          </time>
        ) : null}
      </div>
      <p className="mt-4 text-sm leading-relaxed text-pearl/90 text-pretty">
        {item.text}
      </p>
      <p className="mt-4 text-sm text-mist">{item.author}</p>
      {item.answer ? (
        <p className="mt-3 border-t border-[var(--hairline)] pt-3 text-xs leading-relaxed text-mist text-pretty">
          Ответ студии: {item.answer}
        </p>
      ) : null}
    </article>
  );
}

export function Reviews({ config }: { config: ReviewsConfig[] }) {
  const { cityId, city } = useCity();
  const current = config.find((c) => c.city_id === cityId);
  const reduceMotion = useReducedMotion();
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setExpanded(false);
  }, [cityId]);

  const reviews = useMemo(
    () => (current?.reviews ?? []).filter((r) => r.rating >= 3.5),
    [current?.reviews],
  );
  const visible = expanded ? reviews : reviews.slice(0, INITIAL_COUNT);
  const hasMore = reviews.length > INITIAL_COUNT;

  return (
    <section
      id="reviews"
      className="section-pad relative overflow-hidden border-t border-[var(--hairline)]"
    >
      <SectionAtmosphere place="end" />
      <div className="container-page relative z-[1]">
        <Reveal>
          <SectionHeading title="Отзывы" face="lobster" />

          <AnimatePresence mode="wait">
            <motion.div
              key={cityId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              className="mt-10"
            >
              {reviews.length > 0 ? (
                <div className="space-y-8">
                  <div className="flex flex-wrap items-end justify-between gap-4 border border-[var(--hairline)] p-6 sm:p-8">
                    <div>
                      <p className="text-pearl text-lg">{city.city_name}</p>
                      <p className="mt-2 text-sm text-mist">
                        Отзывы с оценкой от 3,5 · источник 2ГИС
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        {current?.rating != null ? (
                          <p className="display-marck text-3xl text-pearl tabular-nums">
                            {current.rating.toFixed(1)}
                          </p>
                        ) : null}
                        <div>
                          {current?.rating != null ? (
                            <Stars rating={current.rating} />
                          ) : null}
                          {current?.review_count != null ? (
                            <p className="mt-1 text-sm text-mist">
                              {current.review_count}{" "}
                              {current.review_count === 1
                                ? "оценка"
                                : current.review_count < 5
                                  ? "оценки"
                                  : "оценок"}{" "}
                              в 2ГИС
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    {current?.two_gis_url ? (
                      <a
                        href={current.two_gis_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-solid rounded-full px-4 py-2.5 text-sm focus-ring pressable"
                      >
                        Все отзывы в 2ГИС
                      </a>
                    ) : null}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <AnimatePresence initial={false}>
                      {visible.map((item, i) => (
                        <motion.div
                          key={item.id}
                          initial={
                            reduceMotion ? false : { opacity: 0, y: 8 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={reduceMotion ? undefined : { opacity: 0 }}
                          transition={{
                            duration: 0.22,
                            delay: reduceMotion ? 0 : Math.min(i, 5) * 0.03,
                            ease: EASE_OUT,
                          }}
                        >
                          <ReviewCard item={item} />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {hasMore ? (
                    <div className="flex justify-center">
                      <Button
                        type="button"
                        variant="ghost"
                        className="!rounded-sm"
                        onClick={() => setExpanded((v) => !v)}
                      >
                        {expanded
                          ? "Свернуть"
                          : `Ещё ${reviews.length - INITIAL_COUNT}`}
                      </Button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="border border-[var(--hairline)] p-8 md:p-12">
                  <p className="text-pearl text-lg">{city.city_name}</p>
                  <p className="mt-4 max-w-2xl text-mist leading-relaxed">
                    Здесь будет официальный виджет или ссылка на карточку
                    филиала в 2ГИС. Рейтинги не выдумываются — подключение после
                    ID/URL от заказчика.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <span className="border border-[var(--hairline)] px-4 py-2 text-sm text-mist">
                      {current?.rating_placeholder}
                    </span>
                    {current?.two_gis_url ? (
                      <a
                        href={current.two_gis_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-solid rounded-full px-4 py-2 text-sm focus-ring"
                      >
                        Открыть 2ГИС
                      </a>
                    ) : (
                      <span className="text-sm text-mist">
                        URL 2ГИС — заполнить
                      </span>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}
