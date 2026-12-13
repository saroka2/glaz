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
      className="certificates-section section-pad relative scroll-mt-[calc(var(--header-h)+0.75rem)] overflow-hidden border-t border-[var(--hairline)]"
    >
      <SectionAtmosphere place="start" />
      <div className="container-page relative z-[1]">
        <Reveal>
          <SectionHeading
            title="Подарочный сертификат"
            description="Тип съёмки, дизайн, сумма и короткое поздравление — сразу на макете."
            face="marck"
          />
          <div className="mt-12">
            <CertificateBuilder config={config} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
