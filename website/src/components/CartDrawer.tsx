"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/Button";

export function CartDrawer() {
  const { items, open, setOpen, setQty, removeItem, clear, count } = useCart();

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[90]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-void/70 backdrop-blur-sm"
            aria-label="Закрыть корзину"
            onClick={() => setOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-[var(--hairline)] bg-void shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--hairline)] px-5 py-4 pt-[max(1rem,env(safe-area-inset-top))]">
              <h2 id="cart-title" className="text-lg text-pearl">
                Корзина{count ? ` · ${count}` : ""}
              </h2>
              <button
                type="button"
                className="pressable focus-ring rounded-full border border-[var(--hairline)] px-3 py-2 text-sm"
                onClick={() => setOpen(false)}
              >
                Закрыть
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
              {items.length === 0 ? (
                <p className="text-sm text-mist leading-relaxed">
                  Пока пусто. Добавьте съёмку или продукт — можно выбрать несколько.
                </p>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li
                      key={`${item.kind}:${item.id}`}
                      className="grid grid-cols-[72px_1fr] gap-3 border-b border-[var(--hairline)] pb-4"
                    >
                      <div className="relative aspect-square overflow-hidden bg-graphite">
                        {item.image_url ? (
                          <Image
                            src={item.image_url}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="72px"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm text-mist">
                              {item.kind === "service" ? "Съёмка" : "Продукт"}
                            </p>
                            <p className="text-pearl text-pretty">{item.name}</p>
                          </div>
                          <button
                            type="button"
                            className="pressable shrink-0 text-xs text-mist focus-ring rounded-sm"
                            onClick={() => removeItem(item.id, item.kind)}
                          >
                            Убрать
                          </button>
                        </div>
                        <p className="mt-1 text-sm text-silver tabular-nums">
                          {formatPrice(item.price)}
                        </p>
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            type="button"
                            className="pressable focus-ring size-9 rounded-full border border-[var(--hairline)] text-pearl"
                            aria-label="Меньше"
                            onClick={() => setQty(item.id, item.kind, item.qty - 1)}
                          >
                            −
                          </button>
                          <span className="min-w-8 text-center tabular-nums text-pearl">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            className="pressable focus-ring size-9 rounded-full border border-[var(--hairline)] text-pearl"
                            aria-label="Больше"
                            onClick={() => setQty(item.id, item.kind, item.qty + 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-[var(--hairline)] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3">
              {items.length > 0 ? (
                <button
                  type="button"
                  className="text-sm text-mist underline-offset-2 focus-ring rounded-sm"
                  onClick={clear}
                >
                  Очистить корзину
                </button>
              ) : null}
              {items.length > 0 ? (
                <Button
                  href="#booking"
                  className="w-full"
                  onClick={() => setOpen(false)}
                >
                  Оформить заявку
                </Button>
              ) : (
                <Button
                  href="#services"
                  variant="ghost"
                  className="w-full"
                  onClick={() => setOpen(false)}
                >
                  К услугам и продуктам
                </Button>
              )}
              <p className="text-xs text-mist leading-relaxed">
                Это заявка, не оплата онлайн. Администратор подтвердит состав и стоимость.
              </p>
            </div>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function CartButton({ className = "" }: { className?: string }) {
  const { count, setOpen } = useCart();
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className={`pressable relative focus-ring rounded-full border border-[var(--hairline)] px-3 py-2 text-sm text-pearl min-h-11 ${className}`}
      aria-label={count ? `Корзина, ${count}` : "Корзина"}
    >
      Корзина
      {count > 0 ? (
        <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-pearl px-1.5 text-[0.7rem] font-medium text-void tabular-nums">
          {count}
        </span>
      ) : null}
    </button>
  );
}
