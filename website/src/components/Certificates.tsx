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
    <section
      id="certificates"
      className="certificates-section section-pad border-t border-[var(--hairline)]"
    >
      <div className="container-page">
        <Reveal mode="once">
          <SectionHeading
            title="Подарок, который открывает чужую вселенную"
            description="Сертификат на съёмку — готовый подарок: после подтверждения администратором его можно переслать или распечатать. Без выдуманных сроков и условий."
          />

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {list.map((item) => (
              <article key={item.id} className="cert-gift-card">
                <div className="cert-gift-media">
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    fill
                    className="object-contain object-center p-3 sm:object-cover sm:p-0"
                    sizes="(max-width:768px) 100vw, 40vw"
                    loading="lazy"
                  />
                </div>
                <div className="cosmic-glass cert-gift-glass">
                  <div className="min-w-0">
                    <h3 className="text-xl text-pearl text-balance">{item.name}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-pearl/85 text-pretty">
                      {item.description}
                    </p>
                    <div className="cert-gift-meta">
                      <p className="text-sm text-silver text-pretty">{item.format}</p>
                      <p className="text-pearl tabular-nums">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                  </div>
                  <div>
                    <Button
                      href="#booking"
                      variant="ghost"
                      className="w-full sm:w-auto !min-h-11"
                    >
                      Заказать сертификат
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
