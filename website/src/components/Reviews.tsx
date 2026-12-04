"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCity } from "@/context/CityContext";
import type { ReviewsConfig } from "@/lib/types";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";

export function Reviews({ config }: { config: ReviewsConfig[] }) {
  const { cityId, city } = useCity();
  const current = config.find((c) => c.city_id === cityId);

  return (
    <section id="reviews" className="section-pad relative overflow-hidden border-t border-[var(--hairline)]">
      <SectionAtmosphere place="end" />
      <div className="container-page relative z-[1]">
        <Reveal mode="once">
          <SectionHeading title="Голоса гостей студии" />

          <AnimatePresence mode="wait">
            <motion.div
              key={cityId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="mt-10 border border-[var(--hairline)] p-8 md:p-12"
            >
              <p className="text-pearl text-lg">{city.city_name}</p>
              <p className="mt-4 max-w-2xl text-mist leading-relaxed">
                {current?.widget_html
                  ? null
                  : "Здесь будет официальный виджет или ссылка на карточку филиала в 2ГИС. Рейтинги не выдумываются — подключение после ID/URL от заказчика."}
              </p>
              {current?.widget_html ? (
                <div
                  className="mt-6"
                  dangerouslySetInnerHTML={{ __html: current.widget_html }}
                />
              ) : (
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
                    <span className="text-sm text-mist">URL 2ГИС — заполнить</span>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}
