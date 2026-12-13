"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { useCity } from "@/context/CityContext";
import { CitySwitcher } from "@/components/CitySwitcher";
import { SectionHeading } from "@/components/SectionHeading";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { Reveal } from "@/components/Reveal";
import { settings } from "@/lib/cms/mock-data";
import { bindAmbientAutoplay } from "@/lib/autoplay-video";

function isPlaceholder(value: string) {
  return !value || value.includes("[") || value.includes("заполнить");
}

function phoneDigits(phone: string) {
  return phone.replace(/\D/g, "");
}

export function Contacts() {
  const { city } = useCity();
  const reduceMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const digits = phoneDigits(city.phone || "");
  const telegram =
    city.messenger_telegram?.trim() ||
    (digits ? `https://t.me/+${digits}` : "");
  const max = city.messenger_max?.trim() || "";
  const showVideo = Boolean(city.studio_video) && !reduceMotion;
  const studioAlt = `Студия Твой взгляд — ${city.city_name}`;
  const studioPhoto = city.studio_photo || "/images/eyes/gallery/eye-01.webp";

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !showVideo) return;
    const binding = bindAmbientAutoplay(el);
    return () => binding.dispose();
  }, [showVideo, city.studio_video]);

  async function copyMaxPhone() {
    try {
      await navigator.clipboard.writeText(city.phone);
      toast.message("Номер скопирован", {
        description: `Max · ${city.city_name}: Контакты → Найти по номеру`,
      });
    } catch {
      toast.message(city.phone, {
        description: "Скопируйте номер и найдите в Max",
      });
    }
  }

  return (
    <section
      id="contacts"
      className="section-pad relative overflow-hidden border-t border-[var(--hairline)]"
    >
      <SectionAtmosphere place="end" />
      <div className="container-page relative z-[1]">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading title="Студии" />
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
            <div className="media-frame media-frame-studio">
              {showVideo ? (
                <video
                  key={city.studio_video}
                  ref={videoRef}
                  className="ambient-video absolute inset-0 h-full w-full object-cover object-[center_42%]"
                  src={city.studio_video}
                  poster={city.studio_photo || undefined}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={studioAlt}
                />
              ) : (
                <Image
                  key={studioPhoto}
                  src={studioPhoto}
                  alt={studioAlt}
                  fill
                  className="object-cover object-[center_42%]"
                  sizes="(max-width:1024px) 100vw, 50vw"
                  priority
                />
              )}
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
                  <dd className="mt-1 text-base text-pearl break-all">
                    <a href={`mailto:${city.email}`} className="focus-ring rounded-sm">
                      {city.email}
                    </a>
                  </dd>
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
                {telegram ? (
                  <a
                    href={telegram}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-solid rounded-full px-5 py-3 text-sm focus-ring"
                  >
                    Telegram
                  </a>
                ) : null}
                {max ? (
                  <a
                    href={max}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost rounded-full px-5 py-3 text-sm focus-ring"
                  >
                    Max
                  </a>
                ) : (
                  <button
                    type="button"
                    className="btn-ghost rounded-full px-5 py-3 text-sm focus-ring"
                    onClick={copyMaxPhone}
                  >
                    Max — скопировать номер
                  </button>
                )}
                {city.map_url ? (
                  <a
                    href={city.map_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost rounded-full px-5 py-3 text-sm focus-ring"
                  >
                    Маршрут
                  </a>
                ) : null}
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
