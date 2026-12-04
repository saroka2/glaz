"use client";

import type { ProcessStep } from "@/lib/types";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";

export function Process({ steps }: { steps: ProcessStep[] }) {
  return (
    <section id="process" className="section-pad relative overflow-hidden border-t border-[var(--hairline)]">
      <SectionAtmosphere place="start" />
      <div className="container-page relative z-[1]">
        <Reveal mode="once">
          <SectionHeading
            title="От заявки до готовой работы"
            description="Запись подтверждается администратором после разговора — это заявка, а не мгновенный слот."
          />
        </Reveal>
        <ol className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <Reveal
              key={step.id}
              as="li"
              delay={i * 0.06}
              className="relative border-t border-[var(--hairline)] pt-5"
            >
              <span className="text-sm text-iris tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 text-lg text-pearl">{step.title}</h3>
              <p className="mt-3 text-sm text-mist leading-relaxed">{step.description}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
