"use client";

import Image from "next/image";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/Button";

/** Event / on-location shooting — shown only when settings.outbound_shooting_enabled. */
export function Outbound() {
  return (
    <section id="outbound" className="section-pad border-t border-[var(--hairline)]">
      <div className="container-page">
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden border border-[var(--hairline)] bg-void">
              <Image
                src="/images/eyes/gallery/info-outbound.webp"
                alt="Съёмка радужки на мероприятии"
                fill
                className="object-contain object-center p-2"
                sizes="(max-width:1024px) 100vw, 40vw"
                loading="lazy"
              />
            </div>
          </Reveal>
          <Reveal>
            <div className="max-w-xl">
              <SectionHeading
                title="Съёмка на вашем мероприятии"
                description="Можем приехать на свадьбу, день рождения или корпоратив — если формат согласован заранее. Город, оборудование и стоимость обсуждаются индивидуально; заявка не подтверждает выезд автоматически."
              />
              <div className="mt-8">
                <Button href="#booking-outbound" variant="solid">
                  Обсудить выезд
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
