"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useCity } from "@/context/CityContext";
import { CitySwitcher } from "@/components/CitySwitcher";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { settings } from "@/lib/cms/mock-data";

function isPlaceholder(value: string) {
  return !value || value.includes("[") || value.includes("заполнить");
}

export function Contacts() {
  const { city } = useCity();

  return (
    <section id="contacts" className="section-pad border-t border-[var(--hairline)]">
      <div className="container-page">
        <Reveal mode="once">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading title="Где мы снимаем" />
            <CitySwitcher />
          </div>
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={city.city_id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="mt-12 grid gap-8 lg:grid-cols-2"
          >
            <div className="relative min-h-72 overflow-hidden bg-graphite">
              <Image
                key={city.studio_photo}
                src={city.studio_photo || "/images/eyes/gallery/eye-01.webp"}
                alt={`Студия Точка взгляда — ${city.city_name}`}
                fill
                className="object-cover object-center"
                sizes="(max-width:1024px) 100vw, 50vw"
                priority
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-void via-void/70 to-transparent px-4 pb-4 pt-16">
                <p className="text-sm text-pearl">{city.city_name}</p>
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-sm border border-[var(--hairline)] bg-void/50 p-6 sm:p-8">
              <h3 className="text-2xl text-pearl">{city.city_name}</h3>
              <dl className="mt-8 space-y-5 text-sm">
                <div>
                  <dt className="text-mist">Адрес</dt>
                  <dd className="mt-1 text-base text-pearl break-words">{city.address}</dd>
                </div>
                <div>
                  <dt className="text-mist">Телефон</dt>
                  <dd className="mt-1 text-base text-pearl">
                    {isPlaceholder(city.phone) ? (
                      city.phone
                    ) : (
                      <a href={`tel:${city.phone.replace(/\s/g, "")}`} className="focus-ring">
                        {city.phone}
                      </a>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-mist">График</dt>
                  <dd className="mt-1 text-base text-pearl">{city.working_hours}</dd>
                </div>
                <div>
                  <dt className="text-mist">Email</dt>
                  <dd className="mt-1 text-base text-pearl break-all">{city.email}</dd>
                </div>
                {settings.instagram_url ? (
                  <div>
                    <dt className="text-mist">Instagram</dt>
                    <dd className="mt-1 text-base text-pearl">
                      <a
                        href={settings.instagram_url}
                        target="_blank"
                        rel="noreferrer"
                        className="focus-ring rounded-sm link-quiet transition-colors duration-200"
                      >
                        @tvoi.vzgliad
                      </a>
                    </dd>
                  </div>
                ) : null}
              </dl>

              <div className="mt-8 flex flex-wrap gap-3">
                {city.map_url ? (
                  <a
                    href={city.map_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-solid rounded-full px-5 py-3 text-sm focus-ring"
                  >
                    Построить маршрут
                  </a>
                ) : (
                  <span className="rounded-full border border-[var(--hairline)] px-5 py-3 text-sm text-mist">
                    Карта / маршрут — после координат
                  </span>
                )}
                {city.two_gis_url ? (
                  <a
                    href={city.two_gis_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost rounded-full px-5 py-3 text-sm focus-ring"
                  >
                    2ГИС
                  </a>
                ) : null}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
