"use client";

import type { ProcessStep } from "@/lib/types";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { ProcessSteps } from "@/components/ProcessSteps";

export function Process({ steps }: { steps: ProcessStep[] }) {
  return (
    <section
      id="process"
      className="section-pad relative overflow-hidden border-t border-[var(--hairline)]"
    >
      <SectionAtmosphere place="start" />
      <div className="container-page relative z-[1]">
        <Reveal>
          <SectionHeading
            title="Как это проходит"
            description="Заявка → звонок → слот. Без разговора запись не открывается."
          />
        </Reveal>
        <ProcessSteps steps={steps} variant="plain" />
      </div>
    </section>
  );
}
