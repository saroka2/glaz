"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const STORAGE_KEY = "tv-cookie-notice-v1";
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/**
 * Уведомление о строго необходимых cookie (выбор города).
 * Аналитика не подключена — блокирующий баннер с «отказом от метрики» не нужен.
 */
export function CookieNotice() {
  const preferReduce = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Client-only: localStorage is unavailable during SSR; show after hydrate.
    let show = true;
    try {
      show = localStorage.getItem(STORAGE_KEY) !== "1";
    } catch {
      show = true;
    }
    if (show) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- post-hydrate cookie banner
      setVisible(true);
    }
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setVisible(false);
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="Уведомление о файлах cookie"
          initial={
            preferReduce
              ? { opacity: 0 }
              : { opacity: 0, y: 24, scale: 0.98 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            preferReduce
              ? { opacity: 0 }
              : { opacity: 0, y: 18, scale: 0.98 }
          }
          transition={{
            duration: preferReduce ? 0.16 : 0.36,
            ease: EASE_OUT,
          }}
          className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] w-full max-w-full box-border pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-3 md:pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]"
        >
          <div className="pointer-events-auto relative mx-auto mb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] flex max-w-3xl flex-col gap-3 overflow-hidden rounded-2xl border border-[var(--hairline)] bg-graphite px-4 py-3.5 shadow-[0_0_0_1px_rgba(255,255,255,0.04)_inset,0_18px_50px_rgba(0,0,0,0.55),0_4px_14px_rgba(0,0,0,0.35)] sm:flex-row sm:items-center sm:gap-5 sm:px-5 sm:py-4 md:mb-0">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-pearl/25 to-transparent"
            />
            <p className="flex-1 text-sm text-mist leading-relaxed text-pretty">
              Мы используем необходимые файлы cookie и локальное хранилище
              (выбор города), чтобы сайт работал. Аналитику и рекламные cookie
              не подключаем. Подробнее — в{" "}
              <Link
                href="/privacy#cookies"
                className="text-pearl underline underline-offset-4"
              >
                Политике обработки ПДн
              </Link>
              .
            </p>
            <button
              type="button"
              onClick={dismiss}
              className="pressable shrink-0 rounded-full border border-[var(--hairline)] bg-pearl/5 px-4 py-2.5 text-sm text-pearl focus-ring min-h-11"
            >
              Понятно
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
