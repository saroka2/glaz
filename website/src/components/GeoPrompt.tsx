"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCity } from "@/context/CityContext";
import { nearestCity } from "@/lib/geo";
import type { CityId } from "@/lib/types";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function GeoPrompt() {
  const preferReduce = useReducedMotion();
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
  const open = geoPromptOpen || Boolean(suggestCityId);
  const panelKey = suggestCityId ? "suggest" : "ask";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={
            preferReduce
              ? { opacity: 0 }
              : { opacity: 0, y: 28, scale: 0.96 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            preferReduce
              ? { opacity: 0 }
              : { opacity: 0, y: 20, scale: 0.97 }
          }
          transition={{
            duration: preferReduce ? 0.16 : 0.38,
            ease: EASE_OUT,
          }}
          className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] left-3 right-3 z-[70] mx-auto max-w-md overflow-hidden rounded-2xl border border-[var(--hairline)] bg-graphite p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.04)_inset,0_18px_50px_rgba(0,0,0,0.55),0_4px_14px_rgba(0,0,0,0.35)] md:bottom-5 md:left-auto md:right-5 md:p-5"
          role="dialog"
          aria-label="Выбор ближайшей студии"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-pearl/25 to-transparent"
          />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={panelKey}
              initial={
                preferReduce
                  ? { opacity: 0 }
                  : { opacity: 0, y: 8 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                preferReduce
                  ? { opacity: 0 }
                  : { opacity: 0, y: -6 }
              }
              transition={{
                duration: preferReduce ? 0.12 : 0.22,
                ease: EASE_OUT,
              }}
            >
              {!suggestCityId ? (
                <>
                  <p className="text-[1.05rem] font-medium tracking-[-0.01em] text-pearl">
                    Определить ближайшую студию?
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-mist text-pretty">
                    Координаты остаются в браузере и не отправляются на сервер.
                    Если координаты филиалов ещё не заданы, останется
                    Екатеринбург.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="pressable rounded-full bg-pearl px-4 py-2.5 text-sm text-void focus-ring"
                      onClick={requestGeo}
                    >
                      Определить
                    </button>
                    <button
                      type="button"
                      className="pressable rounded-full border border-[var(--hairline)] px-4 py-2.5 text-sm text-pearl focus-ring"
                      onClick={() => setGeoPromptOpen(false)}
                    >
                      Не сейчас
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[1.05rem] font-medium tracking-[-0.01em] text-pearl">
                    Ближе всего: {suggested?.city_name ?? suggestCityId}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-mist">
                    Переключить город?
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="pressable rounded-full bg-pearl px-4 py-2.5 text-sm text-void focus-ring"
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
                      className="pressable rounded-full border border-[var(--hairline)] px-4 py-2.5 text-sm text-pearl focus-ring"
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
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
