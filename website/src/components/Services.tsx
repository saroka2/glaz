"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCity } from "@/context/CityContext";
import { filterByCity, formatPrice } from "@/lib/format";
import type { ProductItem, ServiceItem } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/Button";

export function Services({
  services,
  products,
}: {
  services: ServiceItem[];
  products: ProductItem[];
}) {
  const { cityId } = useCity();
  const cityServices = filterByCity(services, cityId);
  const cityProducts = filterByCity(products, cityId);
  const [shootOpen, setShootOpen] = useState(true);
  const [printOpen, setPrintOpen] = useState(false);
  const ids = useId();
  const shootPanelId = `${ids}-shoot`;
  const printPanelId = `${ids}-print`;
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="services"
      className="services-section section-pad relative overflow-hidden border-t border-[var(--hairline)]"
    >
      <SectionAtmosphere place="mid" scrollDrive />
      <div
        className="services-scroll-vignette"
        data-services-vignette
        aria-hidden="true"
      />
      <div
        className="services-scroll-rail"
        data-services-rail
        aria-hidden="true"
      />
      <div className="container-page relative z-[1]">
        <Reveal mode="once">
          <SectionHeading
            title="Съёмка, печать и объекты"
            description="Цены зависят от города. Оставьте заявку — администратор подтвердит формат и стоимость."
          />
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={cityId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.22,
              ease: [0.23, 1, 0.32, 1],
            }}
          >
            <div className="mt-12 border-t border-[var(--hairline)]">
              <button
                type="button"
                className="pressable focus-ring flex w-full min-h-12 items-center justify-between gap-4 py-5 text-left"
                aria-expanded={shootOpen}
                aria-controls={shootPanelId}
                onClick={() => setShootOpen((v) => !v)}
              >
                <span className="text-xl text-pearl text-balance">Съёмка</span>
                <span className="flex shrink-0 items-center gap-3 text-mist">
                  <span className="text-sm tabular-nums">{cityServices.length}</span>
                  <span
                    className={`inline-block text-base leading-none transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none ${
                      shootOpen ? "rotate-180" : "rotate-0"
                    }`}
                    aria-hidden="true"
                  >
                    ⌄
                  </span>
                </span>
              </button>

              <div
                id={shootPanelId}
                className={`services-accordion${shootOpen ? " is-open" : ""}`}
                role="region"
                aria-label="Съёмка"
                inert={!shootOpen}
              >
                <div className="services-accordion__clip">
                  <div className="services-accordion__body">
                    <div className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
                      {cityServices.map((item) => (
                        <article
                          key={item.id}
                          className="group grid gap-5 py-6 sm:grid-cols-[140px_1fr_auto] sm:items-center"
                        >
                          <div className="relative aspect-square overflow-hidden bg-graphite">
                            <Image
                              src={item.image_url}
                              alt=""
                              fill
                              className="object-cover hover-zoom"
                              sizes="140px"
                            />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-lg text-pearl">{item.name}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-pearl/80">
                              {item.description}
                            </p>
                            <p className="mt-3 text-sm text-silver tabular-nums sm:hidden">
                              {formatPrice(item.price)}
                            </p>
                          </div>
                          <div className="flex flex-col items-stretch gap-3 sm:items-end">
                            <p className="hidden text-sm text-silver tabular-nums sm:block">
                              {formatPrice(item.price)}
                            </p>
                            <Button
                              href="#booking"
                              variant="solid"
                              className="!px-4 !py-2.5"
                            >
                              Записаться
                            </Button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {cityProducts.length > 0 ? (
              <div className="mt-4 border-t border-[var(--hairline)]">
                <button
                  type="button"
                  className="pressable focus-ring flex w-full min-h-12 items-center justify-between gap-4 py-5 text-left"
                  aria-expanded={printOpen}
                  aria-controls={printPanelId}
                  onClick={() => setPrintOpen((v) => !v)}
                >
                  <span className="text-xl text-pearl text-balance">
                    Печать, ламинация и другое
                  </span>
                  <span className="flex shrink-0 items-center gap-3 text-mist">
                    <span className="text-sm tabular-nums">{cityProducts.length}</span>
                    <span
                      className={`inline-block text-base leading-none transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none ${
                        printOpen ? "rotate-180" : "rotate-0"
                      }`}
                      aria-hidden="true"
                    >
                      ⌄
                    </span>
                  </span>
                </button>

                <div
                  id={printPanelId}
                  className={`services-accordion${printOpen ? " is-open" : ""}`}
                  role="region"
                  aria-label="Печать, ламинация и другое"
                  inert={!printOpen}
                >
                  <div className="services-accordion__clip">
                    <div className="services-accordion__body pb-2 pt-2">
                      <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                        {cityProducts.map((item) => (
                          <article
                            key={item.id}
                            className="group flex min-w-0 flex-col"
                          >
                            <div className="relative mb-4 aspect-[4/5] overflow-hidden bg-graphite">
                              <Image
                                src={item.image_url}
                                alt=""
                                fill
                                className="object-contain object-center bg-void p-2 hover-zoom"
                                sizes="(max-width:768px) 100vw, 33vw"
                                loading="lazy"
                              />
                            </div>
                            <div className="flex flex-1 flex-col px-1 py-1">
                              <div className="flex items-start justify-between gap-3">
                                <h4 className="min-w-0 break-words text-pearl">
                                  {item.name}
                                </h4>
                                <span className="shrink-0 text-sm text-silver tabular-nums">
                                  {formatPrice(item.price)}
                                </span>
                              </div>
                              <p className="mt-2 text-sm leading-relaxed text-pearl/80">
                                {item.description}
                              </p>
                              {item.dimensions ? (
                                <p className="mt-2 text-xs text-mist">
                                  {item.dimensions}
                                </p>
                              ) : null}
                              <div className="mt-auto pt-4">
                                <Button
                                  href="#booking"
                                  variant="ghost"
                                  className="w-full !py-2.5"
                                >
                                  В заявку
                                </Button>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
