"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Button } from "@/components/ui/Button";
import { HeroStars } from "@/components/HeroStars";
import type { HomepageContent } from "@/lib/types";

const HERO_VIDEOS = [
  "/videos/hero.mp4",
  "/videos/hero-2.mp4",
  "/videos/hero-3.mp4",
] as const;
/** Blue iris clip (index 1) plays a touch faster than the others. */
const HERO_RATES = [1, 1.2, 1] as const;
/** Crossfade window before end — hides the hard cut between clips. */
const LOOP_CROSSFADE_S = 0.85;

function setVideoSrc(el: HTMLVideoElement, src: string) {
  if (el.dataset.src === src) return;
  el.dataset.src = src;
  el.src = src;
  el.load();
}

function applyClipRate(el: HTMLVideoElement, clipIndex: number) {
  el.playbackRate = HERO_RATES[clipIndex] ?? 1;
}

export function Hero({
  content,
  variant = "desktop",
}: {
  content: HomepageContent;
  variant?: "desktop" | "mobile" | "tablet";
}) {
  const rootRef = useRef<HTMLElement>(null);
  const videoARef = useRef<HTMLVideoElement>(null);
  const videoBRef = useRef<HTMLVideoElement>(null);
  const activeRef = useRef<0 | 1>(0);
  const clipRef = useRef(0);
  const swappingRef = useRef(false);
  const isMobile = variant === "mobile";
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const a = videoARef.current;
    const b = videoBRef.current;
    if (!a || !b) return;

    const pair = [a, b] as const;
    let cancelled = false;

    const setOpacity = (el: HTMLVideoElement, value: number) => {
      el.style.opacity = String(value);
    };

    clipRef.current = 0;
    activeRef.current = 0;
    swappingRef.current = false;

    setVideoSrc(a, HERO_VIDEOS[0]);
    setVideoSrc(b, HERO_VIDEOS[1 % HERO_VIDEOS.length]);
    applyClipRate(a, 0);
    applyClipRate(b, 1);
    setOpacity(a, 0.8);
    setOpacity(b, 0);
    a.currentTime = 0;
    b.currentTime = 0;

    a.play().catch(() => {
      /* autoplay may be blocked — poster remains */
    });

    const onTimeUpdate = () => {
      if (cancelled || swappingRef.current) return;
      const active = pair[activeRef.current];
      if (!active.duration || !Number.isFinite(active.duration)) return;

      const rate = active.playbackRate || 1;
      const remaining = (active.duration - active.currentTime) / rate;
      if (remaining > LOOP_CROSSFADE_S) return;

      swappingRef.current = true;
      const nextClip = (clipRef.current + 1) % HERO_VIDEOS.length;
      const nextIndex = (activeRef.current ^ 1) as 0 | 1;
      const next = pair[nextIndex];

      setVideoSrc(next, HERO_VIDEOS[nextClip]);
      applyClipRate(next, nextClip);
      next.pause();
      next.currentTime = 0;
      setOpacity(next, 0);
      next.play().catch(() => undefined);

      gsap.fromTo(
        next,
        { opacity: 0 },
        {
          opacity: 0.8,
          duration: LOOP_CROSSFADE_S,
          ease: "power1.inOut",
          overwrite: true,
        },
      );
      gsap.to(active, {
        opacity: 0,
        duration: LOOP_CROSSFADE_S,
        ease: "power1.inOut",
        overwrite: true,
        onComplete: () => {
          if (cancelled) return;
          active.pause();
          active.currentTime = 0;
          // Prefetch the clip after next into the idle buffer
          const following = (nextClip + 1) % HERO_VIDEOS.length;
          setVideoSrc(active, HERO_VIDEOS[following]);
          activeRef.current = nextIndex;
          clipRef.current = nextClip;
          swappingRef.current = false;
        },
      });
    };

    a.addEventListener("timeupdate", onTimeUpdate);
    b.addEventListener("timeupdate", onTimeUpdate);

    return () => {
      cancelled = true;
      a.removeEventListener("timeupdate", onTimeUpdate);
      b.removeEventListener("timeupdate", onTimeUpdate);
      gsap.killTweensOf([a, b]);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (reducedMotion) {
      gsap.set(root.querySelectorAll("[data-hero]"), {
        opacity: 1,
        y: 0,
        clearProps: "clipPath,x,y",
      });
      return;
    }

    const ctx = gsap.context(() => {
      // Lead: media. Support: title+sub together, then CTA. One wave, not a queue.
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (isMobile) {
        tl.fromTo(
          "[data-hero=media]",
          { opacity: 0, scale: 1.04 },
          { opacity: 1, scale: 1, duration: 0.7 },
        )
          .fromTo(
            "[data-hero=title], [data-hero=sub]",
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.5, stagger: 0.06 },
            "-=0.28",
          )
          .fromTo(
            "[data-hero=cta]",
            { opacity: 0, y: 8 },
            { opacity: 1, y: 0, duration: 0.4 },
            "-=0.22",
          );
      } else {
        tl.fromTo(
          "[data-hero=media]",
          { opacity: 0, scale: 1.08 },
          { opacity: 1, scale: 1, duration: 0.95 },
        )
          .fromTo(
            "[data-hero=title], [data-hero=sub]",
            { opacity: 0, y: 22 },
            { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 },
            "-=0.4",
          )
          .fromTo(
            "[data-hero=cta]",
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.45 },
            "-=0.28",
          );
      }
    }, root);

    const media = root.querySelector<HTMLElement>("[data-hero=media]");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const onMove = (e: PointerEvent) => {
      if (!media || isMobile || !finePointer.matches || window.innerWidth < 900) return;
      const rect = root.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(media, {
        x: x * 12,
        y: y * 8,
        duration: 0.7,
        ease: "power3.out",
        overwrite: "auto",
      });
    };
    if (!isMobile) root.addEventListener("pointermove", onMove);

    return () => {
      root.removeEventListener("pointermove", onMove);
      ctx.revert();
    };
  }, [isMobile, reducedMotion]);

  const videoClass = `absolute inset-0 h-full w-full object-cover ${
    isMobile ? "object-[center_35%]" : "object-center"
  }`;

  return (
    <section
      ref={rootRef}
      id="top"
      className={`relative overflow-hidden ${
        isMobile
          ? // City bar already clears the fixed header; pull media under the plaque
            "min-h-[92svh] -mt-2"
          : "min-h-[100svh] pt-[var(--header-h)]"
      }`}
    >
      <div className="absolute inset-0">
        <div data-hero="media" className="absolute inset-0">
          {reducedMotion ? (
            <Image
              src={content.hero_image}
              alt="Макрофотография радужки глаза — работа студии Точка взгляда"
              fill
              priority
              sizes="100vw"
              className={`object-cover opacity-80 ${
                isMobile ? "object-[center_35%]" : "object-center"
              }`}
            />
          ) : (
            <>
              <video
                ref={videoARef}
                className={videoClass}
                style={{ opacity: 0.8 }}
                src={HERO_VIDEOS[0]}
                autoPlay
                muted
                playsInline
                preload="auto"
                poster={content.hero_image}
                aria-label="Видео макросъёмки радужки — студия Точка взгляда"
              />
              <video
                ref={videoBRef}
                className={videoClass}
                style={{ opacity: 0 }}
                muted
                playsInline
                preload="metadata"
                aria-hidden="true"
                tabIndex={-1}
              />
            </>
          )}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: [
                "radial-gradient(ellipse 70% 65% at 70% 45%, transparent 0%, rgba(7,8,10,0.35) 55%, rgba(7,8,10,0.82) 100%)",
                "radial-gradient(ellipse 95% 90% at 12% 70%, rgba(7,8,10,0.88) 0%, rgba(7,8,10,0.45) 42%, transparent 72%)",
                "linear-gradient(to top, rgba(7,8,10,0.95) 0%, rgba(7,8,10,0.55) 22%, rgba(7,8,10,0.18) 48%, transparent 72%)",
              ].join(","),
            }}
            aria-hidden="true"
          />
        </div>
        <HeroStars enabled={!reducedMotion} />
      </div>

      <div
        className={`relative container-page flex flex-col ${
          isMobile
            ? "min-h-[calc(92svh-var(--header-h))] justify-end pb-28 pt-10"
            : "min-h-[calc(100svh-var(--header-h))] justify-end pb-16 pt-24 md:pb-24"
        }`}
      >
        <div className={`relative ${isMobile ? "max-w-none" : "max-w-3xl"}`}>
          <h1
            data-hero="title"
            className={`display text-balance text-pearl opacity-0 [text-shadow:0_2px_28px_rgba(0,0,0,0.85),0_0_48px_rgba(0,0,0,0.45)] ${
              isMobile
                ? "text-[clamp(2.15rem,9vw,2.85rem)] leading-[1.18] pb-[0.06em]"
                : "text-[clamp(2.6rem,7vw,5.6rem)] leading-[1.12] pb-[0.08em]"
            }`}
          >
            {content.hero_title.split("\n").map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p
            data-hero="sub"
            className={`leading-relaxed text-pearl/90 opacity-0 [text-shadow:0_1px_18px_rgba(0,0,0,0.8)] ${
              isMobile
                ? "mt-4 max-w-[32ch] text-[0.98rem]"
                : "mt-5 max-w-xl text-base md:text-lg"
            }`}
          >
            {content.hero_subtitle}
          </p>
          <div
            data-hero="cta"
            className={`flex flex-wrap items-center gap-3 opacity-0 ${
              isMobile ? "mt-7" : "mt-9"
            }`}
          >
            {!isMobile && <Button href="#booking">{content.hero_cta}</Button>}
            <Button href="#gallery" variant={isMobile ? "solid" : "ghost"}>
              Смотреть галерею
            </Button>
          </div>
        </div>

        <div
          className={`relative mt-8 flex items-center gap-3 text-sm text-pearl/80 sm:mt-14`}
        >
          <span className="optical-mark" aria-hidden="true" />
          <span>Екатеринбург&nbsp;·&nbsp;Тюмень</span>
        </div>
      </div>
    </section>
  );
}
