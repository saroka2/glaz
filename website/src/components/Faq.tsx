"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { FaqItem } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";

export function Faq({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <section id="faq" className="section-pad border-t border-[var(--hairline)]">
      <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHeading title="Частые вопросы" />
        <div className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
          {items.map((item) => {
            const open = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  className="pressable flex w-full min-h-12 items-center justify-between gap-4 py-5 text-left focus-ring"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : item.id)}
                >
                  <span className="text-pearl text-pretty pr-2">{item.question}</span>
                  <span className="text-mist shrink-0" aria-hidden="true">
                    {open ? "−" : "+"}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-sm text-mist leading-relaxed max-w-2xl">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
