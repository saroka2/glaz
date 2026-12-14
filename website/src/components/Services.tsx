"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCity } from "@/context/CityContext";
import { filterByCity, formatPrice } from "@/lib/format";
import type { ProductItem, ServiceItem } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { Reveal, syncVisibleReveals } from "@/components/Reveal";
import { Button } from "@/components/ui/Button";

const PRODUCT_GROUPS: {
  key: string;
  title: string;
  categories: string[];
}[] = [
  {
    key: "print",
    title: "Бумажные варианты и полароид",
    categories: ["print"],
  },
  {
    key: "addon",
    title: "Дополнения к съёмке",
    categories: ["addon"],
  },
  {
    key: "souvenir",
    title: "Украшения и сувениры",
    categories: ["souvenir"],
  },
  {
    key: "glossy",
    title: "Фотопечать глянец",
    categories: ["glossy"],
  },
  {
    key: "docs",
    title: "Печать документов и ламинация",
    categories: ["docs"],
  },
];

function AccordionHeader({
  title,
  count,
  open,
  panelId,
  onToggle,
}: {
  title: string;
  count: number;
  open: boolean;
  panelId: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="pressable focus-ring flex w-full min-h-12 items-center justify-between gap-4 py-5 text-left"
      aria-expanded={open}
      aria-controls={panelId}
      onClick={onToggle}
    >
      <span className="text-xl text-pearl text-balance">{title}</span>
      <span className="flex shrink-0 items-center gap-3 text-mist">
        <span className="text-sm tabular-nums">{count}</span>
        <span
          className={`inline-block text-base leading-none transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none ${
            open ? "rotate-180" : "rotate-0"
          }`}
          aria-hidden="true"
        >
          ⌄
        </span>
      </span>
    </button>
  );
}

function servicePriceLabel(item: ServiceItem) {
  const base = formatPrice(item.price);
  if (item.category === "aura" && item.id.includes("aura-consult")) {
    return `от ${base}`;
  }
  return base;
}

function ServiceCard({ item }: { item: ServiceItem }) {
  const priceLabel = servicePriceLabel(item);
  return (
    <article className="group flex min-w-0 flex-col">
      <div className="relative mb-3 aspect-square overflow-hidden bg-graphite">
        <Image
          src={item.image_url}
          alt=""
          fill
          className="object-cover object-center hover-zoom"
          sizes="(max-width:768px) 45vw, 220px"
        />
      </div>
      <h3 className="min-w-0 break-words text-[0.9rem] leading-snug text-pearl text-balance sm:text-base">
        {item.name}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-pearl/80 sm:text-sm">
        {item.description}
      </p>
      <p className="mt-2 text-sm text-silver tabular-nums">{priceLabel}</p>
      <div className="mt-auto pt-3">
        <Button
          href="#booking"
          variant="solid"
          className="w-full !px-3 !py-2 text-xs sm:!px-4 sm:!py-2.5 sm:text-sm"
        >
          Записаться
        </Button>
      </div>
    </article>
  );
}

function ProductCard({ item }: { item: ProductItem }) {
  return (
    <article className="group flex min-w-0 flex-col">
      <div className="relative mb-3 aspect-square overflow-hidden bg-graphite sm:mb-4">
        <Image
          src={item.image_url}
          alt=""
          fill
          className="object-cover object-center hover-zoom"
          sizes="(max-width:768px) 45vw, 33vw"
          loading="lazy"
        />
      </div>
      <div className="flex flex-1 flex-col px-0.5 py-1 sm:px-1">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <h4 className="min-w-0 break-words text-[0.9rem] leading-snug text-pearl sm:text-base">
            {item.name}
          </h4>
          <span className="shrink-0 text-sm text-silver tabular-nums">
            {formatPrice(item.price)}
          </span>
        </div>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-pearl/80 sm:mt-2 sm:text-sm">
          {item.description}
        </p>
        {item.dimensions ? (
          <p className="mt-2 text-xs text-mist">{item.dimensions}</p>
        ) : null}
        <div className="mt-auto pt-4">
          <Button href="#booking" variant="ghost" className="w-full !py-2.5">
            В заявку
          </Button>
        </div>
      </div>
    </article>
  );
}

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
  const shootServices = useMemo(
    () =>
      cityServices
        .filter((s) => s.category !== "aura")
        .sort((a, b) => a.sort_order - b.sort_order),
    [cityServices],
  );
  const auraServices = useMemo(
    () =>
      cityServices
        .filter((s) => s.category === "aura")
        .sort((a, b) => a.sort_order - b.sort_order),
    [cityServices],
  );
  const [shootOpen, setShootOpen] = useState(true);
  const [auraOpen, setAuraOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    print: false,
    addon: false,
    souvenir: false,
    glossy: false,
    docs: false,
  });
  const ids = useId();
  const shootPanelId = `${ids}-shoot`;
  const auraPanelId = `${ids}-aura`;
  const reduceMotion = useReducedMotion();

  // Accordion open/close changes page height — keep ScrollTrigger (Reveal) in sync.
  useEffect(() => {
    const id = window.setTimeout(() => {
      syncVisibleReveals();
      window.dispatchEvent(new Event("reveal:sync"));
    }, 260);
    return () => window.clearTimeout(id);
  }, [shootOpen, auraOpen, openGroups]);

  // Deep-link from Aura: open «Фото ауры» accordion, then scroll (after expand).
  useEffect(() => {
    let scrollTimer = 0;
    let syncTimer = 0;

    const afterScrollSync = () => {
      window.clearTimeout(syncTimer);
      syncVisibleReveals();
      window.dispatchEvent(new Event("reveal:sync"));
      // Accordion height + smooth scroll settle — second pass
      syncTimer = window.setTimeout(() => {
        syncVisibleReveals();
        window.dispatchEvent(new Event("reveal:sync"));
      }, 120);
    };

    const openAuraPrices = () => {
      setAuraOpen(true);
      setShootOpen(false);
      window.clearTimeout(scrollTimer);
      // Recalc ST after accordion layout change
      requestAnimationFrame(() => {
        syncVisibleReveals();
      });
      scrollTimer = window.setTimeout(() => {
        const target = document.getElementById("services-aura");
        if (!target) return;

        const onScrollEnd = () => {
          window.removeEventListener("scrollend", onScrollEnd);
          afterScrollSync();
        };
        window.addEventListener("scrollend", onScrollEnd, { once: true });

        target.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });

        // Fallback when scrollend is missing / already at position
        window.clearTimeout(syncTimer);
        syncTimer = window.setTimeout(
          () => {
            window.removeEventListener("scrollend", onScrollEnd);
            afterScrollSync();
          },
          reduceMotion ? 80 : 700,
        );
      }, reduceMotion ? 40 : 280);
    };

    const onHash = () => {
      if (window.location.hash === "#services-aura") openAuraPrices();
    };
    const onOpenEvent = () => openAuraPrices();

    onHash();
    window.addEventListener("hashchange", onHash);
    window.addEventListener("services:open-aura", onOpenEvent);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(syncTimer);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("services:open-aura", onOpenEvent);
    };
  }, [reduceMotion]);

  const groupedProducts = useMemo(() => {
    return PRODUCT_GROUPS.map((group) => ({
      ...group,
      items: cityProducts
        .filter((p) => group.categories.includes(p.category))
        .sort((a, b) => a.sort_order - b.sort_order),
    })).filter((g) => g.items.length > 0);
  }, [cityProducts]);

  function toggleGroup(key: string) {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  }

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
        <Reveal>
          <SectionHeading
            title="Цены"
            description="Радужка и фото ауры — форматы и стоимость. Детали уточним при записи."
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
              <AccordionHeader
                title="Съёмка радужки"
                count={shootServices.length}
                open={shootOpen}
                panelId={shootPanelId}
                onToggle={() => setShootOpen((v) => !v)}
              />

              <div
                id={shootPanelId}
                className={`services-accordion${shootOpen ? " is-open" : ""}`}
                role="region"
                aria-label="Съёмка радужки"
                inert={!shootOpen}
              >
                <div className="services-accordion__clip">
                  <div className="services-accordion__body">
                    <div className="grid grid-cols-2 gap-x-3 gap-y-6 border-b border-[var(--hairline)] pb-6 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-3">
                      {shootServices.map((item) => (
                        <ServiceCard key={item.id} item={item} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {auraServices.length > 0 ? (
              <div
                id="services-aura"
                className="mt-4 scroll-mt-[calc(var(--header-h)+0.75rem)] border-t border-[var(--hairline)]"
              >
                <AccordionHeader
                  title="Фото ауры"
                  count={auraServices.length}
                  open={auraOpen}
                  panelId={auraPanelId}
                  onToggle={() => setAuraOpen((v) => !v)}
                />

                <div
                  id={auraPanelId}
                  className={`services-accordion${auraOpen ? " is-open" : ""}`}
                  role="region"
                  aria-label="Фото ауры"
                  inert={!auraOpen}
                >
                  <div className="services-accordion__clip">
                    <div className="services-accordion__body">
                      <div className="grid grid-cols-2 gap-x-3 gap-y-6 border-b border-[var(--hairline)] pb-6 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-3">
                        {auraServices.map((item) => (
                          <ServiceCard key={item.id} item={item} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {groupedProducts.map((group) => {
              const panelId = `${ids}-${group.key}`;
              const open = Boolean(openGroups[group.key]);
              return (
                <div
                  key={group.key}
                  className="mt-4 border-t border-[var(--hairline)]"
                >
                  <AccordionHeader
                    title={group.title}
                    count={group.items.length}
                    open={open}
                    panelId={panelId}
                    onToggle={() => toggleGroup(group.key)}
                  />

                  <div
                    id={panelId}
                    className={`services-accordion${open ? " is-open" : ""}`}
                    role="region"
                    aria-label={group.title}
                    inert={!open}
                  >
                    <div className="services-accordion__clip">
                      <div className="services-accordion__body pb-2 pt-2">
                        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-3">
                          {group.items.map((item) => (
                            <ProductCard key={item.id} item={item} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
