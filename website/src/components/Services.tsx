"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useCity } from "@/context/CityContext";
import { useCart } from "@/context/CartContext";
import { filterByCity, formatPrice } from "@/lib/format";
import type { ProductItem, ServiceItem } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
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
  const { addItem, hasItem, removeItem } = useCart();
  const cityServices = filterByCity(services, cityId);
  const cityProducts = filterByCity(products, cityId);

  return (
    <section id="services" className="section-pad border-t border-[var(--hairline)]">
      <div className="container-page">
        <Reveal mode="once">
          <SectionHeading
            title="Съёмка, печать и объекты"
            description="Выберите одну или несколько позиций в корзину. Цены зависят от города — если не указаны, уточнит администратор."
          />
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={cityId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          >
            <h3 className="mt-12 text-xl text-pearl text-balance">Съёмка</h3>
            <div className="mt-6 divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
              {cityServices.map((item, index) => {
                const inCart = hasItem(item.id, "service");
                return (
                  <Reveal
                    key={item.id}
                    as="article"
                    delay={Math.min(index, 8) * 0.04}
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
                        type="button"
                        variant={inCart ? "ghost" : "solid"}
                        className="!px-4 !py-2.5"
                        onClick={() =>
                          inCart
                            ? removeItem(item.id, "service")
                            : addItem({
                                id: item.id,
                                kind: "service",
                                name: item.name,
                                price: item.price,
                                image_url: item.image_url,
                              })
                        }
                      >
                        {inCart ? "В корзине" : "В корзину"}
                      </Button>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            <h3 className="mt-16 text-xl text-pearl text-balance">Печать и объекты</h3>
            <div className="mt-6 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {cityProducts.map((item, index) => {
                const inCart = hasItem(item.id, "product");
                return (
                  <Reveal
                    key={item.id}
                    as="article"
                    delay={Math.min(index, 8) * 0.05}
                    className="group min-w-0 flex flex-col"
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
                    <div className="flex flex-1 flex-col rounded-sm bg-void/40 px-1 py-1">
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="min-w-0 break-words text-pearl">{item.name}</h4>
                        <span className="shrink-0 text-sm text-silver tabular-nums">
                          {formatPrice(item.price)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-pearl/80">
                        {item.description}
                      </p>
                      {item.dimensions ? (
                        <p className="mt-2 text-xs text-mist">{item.dimensions}</p>
                      ) : null}
                      <div className="mt-auto pt-4">
                        <Button
                          type="button"
                          variant={inCart ? "ghost" : "solid"}
                          className="w-full !py-2.5"
                          onClick={() =>
                            inCart
                              ? removeItem(item.id, "product")
                              : addItem({
                                  id: item.id,
                                  kind: "product",
                                  name: item.name,
                                  price: item.price,
                                  image_url: item.image_url,
                                })
                          }
                        >
                          {inCart ? "В корзине · убрать" : "В корзину"}
                        </Button>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
