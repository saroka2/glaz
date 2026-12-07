"use client";

import type { CertificateConfig } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { CertificateBuilder } from "@/components/certificates/CertificateBuilder";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";

export function Certificates({ config }: { config: CertificateConfig }) {
  return (
    <section
      id="certificates"
      className="certificates-section section-pad relative overflow-hidden border-t border-[var(--hairline)]"
    >
      <SectionAtmosphere place="start" />
      <div className="container-page relative z-[1]">
        <Reveal mode="once">
          <SectionHeading
            title="Подарок, который открывает чужую вселенную"
            description="Соберите сертификат сами: тип съёмки, дизайн, номинал и пару тёплых слов. Сумма и поздравление сразу появляются на макете."
          />
          <div className="mt-12">
            <CertificateBuilder config={config} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
