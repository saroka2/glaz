"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCity } from "@/context/CityContext";
import { nearestCity } from "@/lib/geo";
import type { CityId } from "@/lib/types";

export function GeoPrompt() {
  const {
    cities,
    geoPromptOpen,
    setGeoPromptOpen,
    suggestCityId,
    setSuggestCityId,
    setCityId,
    cityId,
  } = useCity();

  async function requestGeo() {
    if (!navigator.geolocation) {
      setGeoPromptOpen(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nearest = nearestCity(
          pos.coords.latitude,
          pos.coords.longitude,
          cities,
        );
        if (nearest && nearest !== cityId) {
          setSuggestCityId(nearest);
        } else {
          setGeoPromptOpen(false);
        }
      },
      () => setGeoPromptOpen(false),
      { enableHighAccuracy: false, timeout: 8000 },
    );
  }

  const suggested = cities.find((c) => c.city_id === suggestCityId);

  return (
    <AnimatePresence>
      {(geoPromptOpen || suggestCityId) && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
          className="fixed bottom-4 left-4 right-4 z-[70] mx-auto max-w-md border border-[var(--hairline)] bg-graphite/95 p-5 shadow-2xl backdrop-blur-xl md:left-auto"
          role="dialog"
          aria-label="Выбор ближайшей студии"
        >
          {!suggestCityId ? (
            <>
              <p className="text-pearl">Определить ближайшую студию?</p>
              <p className="mt-2 text-sm text-mist">
                Координаты остаются в браузере и не отправляются на сервер.
                Если координаты филиалов ещё не заданы, останется Екатеринбург.
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  className="rounded-full bg-pearl px-4 py-2 text-sm text-void focus-ring"
                  onClick={requestGeo}
                >
                  Определить
                </button>
                <button
                  type="button"
                  className="rounded-full border border-[var(--hairline)] px-4 py-2 text-sm focus-ring"
                  onClick={() => setGeoPromptOpen(false)}
                >
                  Не сейчас
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-pearl">
                Ближе всего: {suggested?.city_name ?? suggestCityId}
              </p>
              <p className="mt-2 text-sm text-mist">Переключить город?</p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  className="rounded-full bg-pearl px-4 py-2 text-sm text-void focus-ring"
                  onClick={() => {
                    setCityId(suggestCityId as CityId, true);
                    setSuggestCityId(null);
                    setGeoPromptOpen(false);
                  }}
                >
                  Переключить
                </button>
                <button
                  type="button"
                  className="rounded-full border border-[var(--hairline)] px-4 py-2 text-sm focus-ring"
                  onClick={() => {
                    setSuggestCityId(null);
                    setGeoPromptOpen(false);
                  }}
                >
                  Остаться
                </button>
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
