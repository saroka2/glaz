"use client";

import Image from "next/image";
import { useCity } from "@/context/CityContext";
import { filterByCity, formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import type { CertificateItem } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";

export function Certificates({ items }: { items: CertificateItem[] }) {
  const { cityId } = useCity();
  const list = filterByCity(items, cityId);

  return (
    <section id="certificates" className="section-pad border-t border-[var(--hairline)]">
      <div className="container-page">
        <Reveal mode="once">
          <SectionHeading
            title="Подарок, который открывает чужую вселенную"
            description="Сертификат на съёмку — без выдуманных сроков и условий. Детали подтвердит администратор."
          />
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {list.map((item, index) => (
            <Reveal
              key={item.id}
              as="article"
              delay={index * 0.08}
              className="grid overflow-hidden border border-[var(--hairline)] sm:grid-cols-[1fr_1.1fr]"
            >
              <div className="relative min-h-56 bg-void sm:min-h-full">
                <Image
                  src={item.image_url}
                  alt=""
                  fill
                  className="object-contain object-center p-2 sm:object-cover sm:p-0"
                  sizes="(max-width:768px) 100vw, 40vw"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-col justify-between bg-void/60 p-6">
                <div>
                  <h3 className="text-xl text-pearl text-balance">{item.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-pearl/85">
                    {item.description}
                  </p>
                  <p className="mt-4 text-sm text-silver">{item.format}</p>
                  <p className="mt-2 text-pearl tabular-nums">{formatPrice(item.price)}</p>
                </div>
                <div className="mt-6">
                  <Button href="#booking" variant="ghost">
                    Заказать сертификат
                  </Button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
