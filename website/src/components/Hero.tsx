"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Button } from "@/components/ui/Button";
import { HeroStars } from "@/components/HeroStars";
import {
  playAmbientWhenReady,
  prepareAmbientVideo,
  whenVideoCanPlay,
} from "@/lib/autoplay-video";
import { signalHeroMediaReady } from "@/lib/boot-ready";
import type { HomepageContent } from "@/lib/types";

const HERO_VIDEOS = [
  "/videos/hero-v2.mp4",
  "/videos/hero-2-v2.mp4",
  "/videos/hero-3-v2.mp4",
] as const;
/** Blue iris clip (index 1) plays a touch faster than the others. */
const HERO_RATES = [1, 1.2, 1] as const;
/** Crossfade window before end — hides the hard cut between clips. */
const LOOP_CROSSFADE_S = 0.85;

function setVideoSrc(el: HTMLVideoElement, src: string) {
  if (el.dataset.src === src && (el.currentSrc.endsWith(src) || el.getAttribute("src") === src)) {
    return;
  }
  el.dataset.src = src;
  el.src = src;
  // Avoid load() while a fetch is already in flight — aborts leave readyState 0.
  if (el.networkState !== HTMLMediaElement.NETWORK_LOADING) {
    el.load();
  }
}

function applyClipRate(el: HTMLVideoElement, clipIndex: number) {
  el.playbackRate = HERO_RATES[clipIndex] ?? 1;
}

function safeSeekStart(el: HTMLVideoElement) {
  try {
    if (el.readyState >= HTMLMediaElement.HAVE_METADATA) {
      el.currentTime = 0;
    }
  } catch {
    /* ignore seek before metadata */
  }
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
  const [videoLive, setVideoLive] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Critical-path signal for SiteIntro boot gate (poster / first clip).
  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      if (reducedMotion) {
        signalHeroMediaReady();
        return;
      }
      const a = videoARef.current;
      if (!a) {
        signalHeroMediaReady();
        return;
      }
      prepareAmbientVideo(a);
      a.dataset.src = HERO_VIDEOS[0];
      await whenVideoCanPlay(a, 4000);
      if (!cancelled) signalHeroMediaReady();
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [reducedMotion, content.hero_image]);

  useEffect(() => {
    if (reducedMotion) return;

    const a = videoARef.current;
    const b = videoBRef.current;
    if (!a || !b) return;

    const pair = [a, b] as const;
    let cancelled = false;
    let started = false;

    const setOpacity = (el: HTMLVideoElement, value: number) => {
      el.style.opacity = String(value);
    };

    clipRef.current = 0;
    activeRef.current = 0;
    swappingRef.current = false;

    // JSX already sets video A src — only stamp dataset to avoid a second load().
    prepareAmbientVideo(a);
    prepareAmbientVideo(b);
    a.dataset.src = HERO_VIDEOS[0];
    applyClipRate(a, 0);
    applyClipRate(b, 1);
    // Keep dark under intro — don't fight the opening ritual for bandwidth.
    setOpacity(a, 0);
    setOpacity(b, 0);
    prepareAmbientVideo(a);
    prepareAmbientVideo(b);

    const markLive = () => {
      if (cancelled) return;
      setVideoLive(true);
    };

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
      safeSeekStart(next);
      setOpacity(next, 0);
      void playAmbientWhenReady(next);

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
          safeSeekStart(active);
          // Prefetch the clip after next into the idle buffer
          const following = (nextClip + 1) % HERO_VIDEOS.length;
          setVideoSrc(active, HERO_VIDEOS[following]);
          activeRef.current = nextIndex;
          clipRef.current = nextClip;
          swappingRef.current = false;
        },
      });
    };

    const ensurePlaying = () => {
      if (cancelled || !started) return;
      const active = pair[activeRef.current];
      void playAmbientWhenReady(active).then((ok) => {
        if (ok) markLive();
      });
    };

    const onStall = () => {
      if (cancelled || !started) return;
      ensurePlaying();
    };

    const startLoop = () => {
      if (cancelled || started) return;
      started = true;
      a.addEventListener("timeupdate", onTimeUpdate);
      b.addEventListener("timeupdate", onTimeUpdate);
      a.addEventListener("playing", markLive);
      a.addEventListener("stalled", onStall);
      a.addEventListener("waiting", onStall);
      a.addEventListener("suspend", onStall);
      b.addEventListener("stalled", onStall);
      b.addEventListener("waiting", onStall);

      void (async () => {
        const ok = await playAmbientWhenReady(a);
        if (cancelled) return;
        if (ok) {
          setOpacity(a, 0.8);
          markLive();
          // Prefetch next clip only after the first is actually playing.
          setVideoSrc(b, HERO_VIDEOS[1 % HERO_VIDEOS.length]);
        } else {
          // Still reveal the element; gesture handlers will retry play.
          setOpacity(a, 0.8);
          ensurePlaying();
          setVideoSrc(b, HERO_VIDEOS[1 % HERO_VIDEOS.length]);
        }
      })();
    };

    const unlockEvents = ["pointerdown", "touchstart", "keydown", "click"] as const;
    for (const evt of unlockEvents) {
      window.addEventListener(evt, ensurePlaying, { passive: true });
    }
    document.addEventListener("visibilitychange", ensurePlaying);
    window.addEventListener("pageshow", ensurePlaying);

    let failsafe = 0;
    const introDone = document.documentElement.dataset.intro === "done";
    if (introDone) {
      startLoop();
    } else {
      window.addEventListener("site-intro-done", startLoop, { once: true });
      // Failsafe if intro event is missed after hydration.
      failsafe = window.setTimeout(startLoop, 9000);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
      window.removeEventListener("site-intro-done", startLoop);
      a.removeEventListener("timeupdate", onTimeUpdate);
      b.removeEventListener("timeupdate", onTimeUpdate);
      a.removeEventListener("playing", markLive);
      a.removeEventListener("stalled", onStall);
      a.removeEventListener("waiting", onStall);
      a.removeEventListener("suspend", onStall);
      b.removeEventListener("stalled", onStall);
      b.removeEventListener("waiting", onStall);
      for (const evt of unlockEvents) {
        window.removeEventListener(evt, ensurePlaying);
      }
      document.removeEventListener("visibilitychange", ensurePlaying);
      window.removeEventListener("pageshow", ensurePlaying);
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
        filter: "none",
        clearProps: "clipPath,x,y,filter",
      });
      return;
    }

    let cancelled = false;
    let ctx: gsap.Context | null = null;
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

    let started = false;
    let safety = 0;
    const playEntrance = () => {
      if (cancelled || started) return;
      started = true;
      window.clearTimeout(safety);
      ctx = gsap.context(() => {
        // Soft rise: blur + Y, staggered. Lead = media.
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        const yTitle = isMobile ? 18 : 36;
        const yCta = isMobile ? 12 : 16;
        tl.fromTo(
          "[data-hero=media]",
          { opacity: 0, scale: isMobile ? 1.04 : 1.08 },
          { opacity: 1, scale: 1, duration: isMobile ? 0.75 : 1.05 },
        )
          .fromTo(
            "[data-hero=title]",
            { opacity: 0, y: yTitle },
            {
              opacity: 1,
              y: 0,
              duration: isMobile ? 0.7 : 1.05,
              onComplete: () => {
                gsap.set("[data-hero=title]", { clearProps: "filter,transform" });
              },
            },
            "-=0.45",
          )
          .fromTo(
            "[data-hero=sub]",
            { opacity: 0, y: yTitle * 0.7 },
            {
              opacity: 1,
              y: 0,
              duration: isMobile ? 0.55 : 0.85,
              onComplete: () => {
                gsap.set("[data-hero=sub]", { clearProps: "filter,transform" });
              },
            },
            "-=0.7",
          )
          .fromTo(
            "[data-hero=cta]",
            { opacity: 0, y: yCta },
            {
              opacity: 1,
              y: 0,
              duration: isMobile ? 0.45 : 0.6,
              onComplete: () => {
                gsap.set("[data-hero=cta]", { clearProps: "filter,transform" });
              },
            },
            "-=0.5",
          );
      }, root);
      if (!isMobile) root.addEventListener("pointermove", onMove);
    };

    // Never leave hero text stuck at opacity:0 if intro event is missed.
    const introDone = document.documentElement.dataset.intro === "done";
    if (introDone) {
      playEntrance();
    } else {
      window.addEventListener("site-intro-done", playEntrance, { once: true });
      // Code intro ~3.5–5s at 0.85–1.25×; keep veiled until event or failsafe.
      safety = window.setTimeout(playEntrance, 8000);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
      window.removeEventListener("site-intro-done", playEntrance);
      root.removeEventListener("pointermove", onMove);
      ctx?.revert();
    };
  }, [isMobile, reducedMotion]);

  const videoClass = `absolute inset-0 h-full w-full object-cover ${
    isMobile ? "object-[center_42%]" : "object-center"
  }`;

  return (
    <section
      ref={rootRef}
      id="top"
      className={`relative overflow-hidden ${
        isMobile
          ? "min-h-[92svh] pt-[var(--header-h)]"
          : "min-h-[100svh] pt-[var(--header-h)]"
      }`}
    >
      <div className="absolute inset-0">
        <div data-hero="media" className="absolute inset-0">
          {/* Still underlay until motion starts (and always for reduced-motion). */}
          <Image
            src={content.hero_image}
            alt="Макросъёмка радужки — студия Твой взгляд"
            fill
            priority
            sizes="100vw"
            className={`object-cover transition-opacity duration-500 ${
              isMobile ? "object-[center_42%]" : "object-center"
            } ${!reducedMotion && videoLive ? "opacity-0" : "opacity-80"}`}
            aria-hidden={!reducedMotion && videoLive ? true : undefined}
          />
          {!reducedMotion && (
            <>
              <video
                ref={videoARef}
                className={`ambient-video ${videoClass}`}
                style={{ opacity: 0 }}
                src={HERO_VIDEOS[0]}
                autoPlay
                muted
                playsInline
                preload="auto"
                poster={content.hero_image}
                aria-label="Видео макросъёмки радужки — студия Твой взгляд"
              />
              <video
                ref={videoBRef}
                className={`ambient-video ${videoClass}`}
                style={{ opacity: 0 }}
                muted
                playsInline
                preload="auto"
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
            ? "min-h-[calc(92svh-var(--header-h))] justify-end pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] pt-8"
            : "min-h-[calc(100svh-var(--header-h))] justify-end pb-16 pt-24 md:pb-24"
        }`}
      >
        <div className={`relative ${isMobile ? "max-w-none" : "max-w-3xl"}`}>
          <h1
            data-hero="title"
            className={`display-hero text-balance text-pearl opacity-0 [text-shadow:0_2px_28px_rgba(0,0,0,0.85),0_0_48px_rgba(0,0,0,0.45)] ${
              isMobile
                ? "text-[clamp(2.1rem,8.5vw,2.85rem)] pb-[0.05em]"
                : "text-[clamp(2.55rem,5.8vw,4.65rem)] pb-[0.05em]"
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
