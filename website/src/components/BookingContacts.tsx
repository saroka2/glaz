"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import type { City } from "@/lib/types";

function phoneDigits(phone: string) {
  return phone.replace(/\D/g, "");
}

function messengerLinks(city: City) {
  const digits = phoneDigits(city.phone || "");
  const whatsapp =
    city.messenger_whatsapp?.trim() ||
    (digits ? `https://wa.me/${digits}` : "");
  const telegram =
    city.messenger_telegram?.trim() ||
    (digits ? `https://t.me/+${digits}` : "");
  const max = city.messenger_max?.trim() || "";
  return { whatsapp, telegram, max, digits };
}

/** City-aware messenger menu for the booking aside. */
export function BookingContacts({ city }: { city: City }) {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const panelId = useId();
  const links = messengerLinks(city);

  useEffect(() => {
    setOpen(false);
  }, [city.city_id]);

  async function copyMaxPhone() {
    try {
      await navigator.clipboard.writeText(city.phone);
      toast.message("Номер скопирован", {
        description: `Max · ${city.city_name}: Контакты → Найти по номеру`,
      });
    } catch {
      toast.message(city.phone, {
        description: "Скопируйте номер и найдите в Max",
      });
    }
  }

  return (
    <div className="booking-contacts mt-8">
      <button
        type="button"
        className="pressable focus-ring inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--hairline)] px-5 text-sm text-pearl"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        Контакты
        <span className="text-mist" aria-hidden="true">
          {open ? "−" : "+"}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            key="contacts-panel"
            initial={
              reduceMotion
                ? { height: "auto", opacity: 1 }
                : { height: 0, opacity: 0 }
            }
            animate={{ height: "auto", opacity: 1 }}
            exit={
              reduceMotion
                ? { height: "auto", opacity: 0 }
                : { height: 0, opacity: 0 }
            }
            transition={{
              duration: reduceMotion ? 0.01 : 0.22,
              ease: [0.23, 1, 0.32, 1],
            }}
            className="overflow-hidden"
          >
            <div className="booking-contacts__panel mt-3 flex flex-col gap-2 border border-[var(--hairline)] bg-void/40 p-3">
              <p className="px-1 text-xs text-mist">
                {city.city_name}:{" "}
                <a
                  href={`tel:${links.digits}`}
                  className="text-pearl focus-ring rounded-sm"
                >
                  {city.phone}
                </a>
              </p>
              {links.whatsapp ? (
                <a
                  href={links.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="pressable focus-ring inline-flex min-h-11 items-center rounded-sm border border-[var(--hairline)] px-4 text-sm text-pearl"
                >
                  Написать в WhatsApp
                </a>
              ) : null}
              {links.telegram ? (
                <a
                  href={links.telegram}
                  target="_blank"
                  rel="noreferrer"
                  className="pressable focus-ring inline-flex min-h-11 items-center rounded-sm border border-[var(--hairline)] px-4 text-sm text-pearl"
                >
                  Написать в Telegram
                </a>
              ) : null}
              {links.max ? (
                <a
                  href={links.max}
                  target="_blank"
                  rel="noreferrer"
                  className="pressable focus-ring inline-flex min-h-11 items-center rounded-sm border border-[var(--hairline)] px-4 text-sm text-pearl"
                >
                  Написать в Max
                </a>
              ) : (
                <button
                  type="button"
                  className="pressable focus-ring inline-flex min-h-11 items-center rounded-sm border border-[var(--hairline)] px-4 text-left text-sm text-pearl"
                  onClick={copyMaxPhone}
                >
                  Max — скопировать номер
                </button>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
