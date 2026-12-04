"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { FaqItem } from "@/lib/types";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";

const NOTES = [
  {
    title: "Запись",
    text: "Съёмка только по заявке — администратор подтверждает слот после разговора.",
  },
  {
    title: "Длительность",
    text: "Обычно 15–40 минут; точное время зависит от формата и числа участников.",
  },
  {
    title: "Линзы и дети",
    text: "Прозрачные линзы обычно ок; цветные лучше снять. Детская съёмка — по возрасту.",
  },
] as const;

export function Faq({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="faq"
      className="faq-section section-pad relative overflow-hidden border-t border-[var(--hairline)]"
    >
      <SectionAtmosphere place="start" />
      <div className="container-page relative z-[1] grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] lg:gap-14 lg:items-start">
        <Reveal mode="once" className="faq-aside min-w-0">
          <SectionHeading
            title="Частые вопросы"
            description="Коротко о записи, съёмке и печати. Если ответа нет — напишите в заявке, администратор уточнит."
          />
          <ul className="faq-notes mt-10 space-y-5 border-t border-[var(--hairline)] pt-8">
            {NOTES.map((note) => (
              <li key={note.title} className="min-w-0">
                <p className="text-sm text-pearl">{note.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-mist text-pretty">
                  {note.text}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="faq-list divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
          {items.map((item) => {
            const open = openId === item.id;
            return (
              <div key={item.id} className="faq-item">
                <button
                  type="button"
                  className="pressable flex w-full min-h-12 items-center justify-between gap-4 py-5 text-left focus-ring"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : item.id)}
                >
                  <span className="text-pearl text-pretty pr-2 text-[0.98rem] sm:text-base">
                    {item.question}
                  </span>
                  <span
                    className="faq-item__icon text-mist shrink-0 tabular-nums"
                    aria-hidden="true"
                  >
                    {open ? "−" : "+"}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div
                      key="answer"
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
                        duration: reduceMotion ? 0.01 : 0.24,
                        ease: [0.23, 1, 0.32, 1],
                      }}
                      className="overflow-hidden"
                    >
                      <p className="faq-item__answer pb-6 pr-8 text-[0.9375rem] leading-[1.65] text-mist text-pretty max-w-2xl">
                        {item.answer}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
