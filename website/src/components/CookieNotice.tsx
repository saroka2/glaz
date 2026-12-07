"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const STORAGE_KEY = "tv-cookie-notice-v1";

/**
 * Уведомление о строго необходимых cookie (выбор города).
 * Аналитика не подключена — блокирующий баннер с «отказом от метрики» не нужен.
 */
export function CookieNotice() {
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

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Уведомление о файлах cookie"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] w-full max-w-full box-border pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-3"
    >
      <div className="pointer-events-auto mx-auto flex max-w-3xl flex-col gap-3 border border-[var(--hairline)] bg-void/90 px-4 py-3 shadow-[0_-8px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:flex-row sm:items-center sm:gap-5 md:mb-0 mb-16">
        <p className="flex-1 text-sm text-mist leading-relaxed text-pretty">
          Мы используем необходимые файлы cookie и локальное хранилище (выбор города),
          чтобы сайт работал. Аналитику и рекламные cookie не подключаем. Подробнее — в{" "}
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
          className="pressable shrink-0 rounded-full border border-[var(--hairline)] px-4 py-2.5 text-sm text-pearl focus-ring min-h-11"
        >
          Понятно
        </button>
      </div>
    </div>
  );
}
