"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { waitForBootReady } from "@/lib/boot-ready";

const RATE_MIN = 0.9;
const RATE_MAX = 1.15;
/** Timeline time when brand is fully in — hold here until boot ready. */
const HOLD_AT = 2.4;
/** Wall-clock minimum ritual before accelerate-out (fast cache). */
const MIN_RITUAL_MS = 1400;
const HARD_FAILSAFE_MS = 9000;
const ACCEL_SCALE = 3.2;
const ACCEL_RAMP_S = 0.28;

type SiteIntroProps = {
  onComplete?: () => void;
};

function randomTimeScale() {
  return RATE_MIN + Math.random() * (RATE_MAX - RATE_MIN);
}

/** Soft starfield — paint once, no per-frame React state. */
function paintStars(canvas: HTMLCanvasElement) {
  const parent = canvas.parentElement;
  if (!parent) return;
  const { width, height } = parent.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.floor(width * dpr));
  canvas.height = Math.max(1, Math.floor(height * dpr));
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const count = Math.min(90, Math.floor((width * height) / 14000));
  for (let i = 0; i < count; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = 0.4 + Math.random() * 1.4;
    const a = 0.25 + Math.random() * 0.55;
    ctx.beginPath();
    ctx.fillStyle = `rgba(232, 234, 238, ${a})`;
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Opening ritual tied to critical boot assets.
 * Hold on brand while loading → accelerate-out when ready → site-intro-done.
 */
export function SiteIntro({ onComplete }: SiteIntroProps) {
  const [active, setActive] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<HTMLCanvasElement>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.intro = "pending";
    document.body.style.overflow = "hidden";

    const root = rootRef.current;
    if (!root) return;

    const veil = root.querySelector<HTMLElement>("[data-intro=veil]");
    const stars = root.querySelector<HTMLElement>("[data-intro=stars]");
    const nebula = root.querySelector<HTMLElement>("[data-intro=nebula]");
    const iris = root.querySelector<HTMLElement>("[data-intro=iris]");
    const chrome = root.querySelector<HTMLElement>("[data-intro=chrome]");
    const brand = root.querySelector<HTMLElement>("[data-intro=brand]");
    const canvas = starsRef.current;

    let onResize: (() => void) | undefined;
    if (canvas) {
      paintStars(canvas);
      onResize = () => paintStars(canvas);
      window.addEventListener("resize", onResize);
    }

    const startedAt = performance.now();
    let bootReady = false;
    let holding = false;
    let releaseTimer = 0;
    let breatheTween: gsap.core.Tween | null = null;
    let accelTween: gsap.core.Tween | null = null;
    let cancelled = false;

    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      breatheTween?.kill();
      accelTween?.kill();
      document.body.style.overflow = "";
      document.documentElement.dataset.intro = "done";
      window.dispatchEvent(new CustomEvent("site-intro-done"));
      onComplete?.();
      setActive(false);
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Reduced motion: wait for ready (short cap), then static opacity fade.
    if (reduced) {
      gsap.set([stars, nebula, iris, chrome], { opacity: 1, scale: 1, rotation: 0 });
      gsap.set(brand, { opacity: 0, scale: 0.97 });

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        paused: true,
        onComplete: finish,
      });
      tl.to(brand, { opacity: 1, scale: 1, duration: 0.4 }, 0)
        .to([iris, chrome], { opacity: 0, duration: 0.22 }, 0.08)
        .to([brand, nebula, stars], { opacity: 0, duration: 0.32 }, 0.55)
        .to(veil, { opacity: 0, duration: 0.36 }, 0.62);

      const playExit = () => {
        if (cancelled || finishedRef.current) return;
        tl.play(0);
      };

      const failsafe = window.setTimeout(() => {
        if (!finishedRef.current) playExit();
      }, Math.min(HARD_FAILSAFE_MS, 1200));

      waitForBootReady().then(() => {
        if (cancelled || finishedRef.current) return;
        window.clearTimeout(failsafe);
        const wait = Math.max(0, 400 - (performance.now() - startedAt));
        window.setTimeout(playExit, wait);
      });

      return () => {
        cancelled = true;
        window.clearTimeout(failsafe);
        tl.kill();
        document.body.style.overflow = "";
        if (onResize) window.removeEventListener("resize", onResize);
      };
    }

    gsap.set(stars, { opacity: 0 });
    gsap.set(nebula, { opacity: 0, rotation: -8, scale: 1.05 });
    gsap.set(iris, { opacity: 0, scale: 0.94 });
    gsap.set(chrome, { opacity: 0, scale: 0.97 });
    gsap.set(brand, { opacity: 0, scale: 0.96 });

    const speed = randomTimeScale();
    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: finish,
    });
    tl.timeScale(speed);

    const startBreathe = () => {
      if (!brand || breatheTween) return;
      breatheTween = gsap.to(brand, {
        scale: 1.018,
        duration: 1.35,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    };

    const stopBreathe = () => {
      breatheTween?.kill();
      breatheTween = null;
      if (brand) gsap.set(brand, { scale: 1 });
    };

    const accelerateOut = () => {
      if (finishedRef.current || cancelled) return;
      stopBreathe();
      holding = false;
      accelTween?.kill();
      if (tl.paused()) tl.play();
      accelTween = gsap.to(tl, {
        timeScale: ACCEL_SCALE,
        duration: ACCEL_RAMP_S,
        ease: "power2.in",
        overwrite: true,
      });
    };

    const releaseHold = () => {
      if (finishedRef.current || cancelled) return;
      if (holding || tl.time() >= HOLD_AT - 0.02) {
        holding = false;
        accelerateOut();
      }
    };

    const onBootReady = () => {
      if (bootReady || cancelled) return;
      bootReady = true;
      const elapsed = performance.now() - startedAt;
      const waitMore = Math.max(0, MIN_RITUAL_MS - elapsed);
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(releaseHold, waitMore);
    };

    // Lead iris bloom → brand lockup (entrance).
    tl.to(stars, { opacity: 1, duration: 0.9 }, 0)
      .to(
        nebula,
        { opacity: 1, rotation: 12, scale: 1, duration: 1.15, ease: "power2.inOut" },
        0.12,
      )
      .to(iris, { opacity: 1, scale: 1.04, duration: 1.15 }, 0.28)
      .to(iris, { scale: 1, duration: 0.55, ease: "power2.inOut" }, 1.2)
      .to(chrome, { opacity: 1, scale: 1, duration: 0.9 }, 0.42)
      .to([iris, chrome], { opacity: 0, scale: 0.97, duration: 0.45 }, 1.55)
      .to(brand, { opacity: 1, scale: 1, duration: 0.75 }, 1.65)
      .addLabel("hold", HOLD_AT)
      .call(() => {
        if (finishedRef.current || cancelled) return;
        if (bootReady) {
          // Ready during entrance — accelerate the exit immediately.
          accelerateOut();
          return;
        }
        // Hold on brand until boot ready — breathe, don't crawl into exit.
        holding = true;
        tl.pause();
        startBreathe();
      }, undefined, "hold")
      // Exit — asymmetric: brand leaves first, veil follows.
      .to(brand, { opacity: 0, scale: 1.02, duration: 0.4, ease: "power2.in" }, HOLD_AT + 0.04)
      .to([nebula, stars], { opacity: 0, duration: 0.5 }, HOLD_AT + 0.08)
      .to(veil, { opacity: 0, duration: 0.55 }, HOLD_AT + 0.12);

    waitForBootReady().then(() => {
      if (!cancelled) onBootReady();
    });

    const failsafe = window.setTimeout(() => {
      if (finishedRef.current || cancelled) return;
      bootReady = true;
      stopBreathe();
      accelTween?.kill();
      tl.timeScale(ACCEL_SCALE);
      if (tl.paused()) tl.play();
      // If still early, jump to exit tail.
      if (tl.time() < HOLD_AT) {
        tl.time(HOLD_AT);
      }
    }, HARD_FAILSAFE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
      window.clearTimeout(releaseTimer);
      stopBreathe();
      accelTween?.kill();
      tl.kill();
      document.body.style.overflow = "";
      if (onResize) window.removeEventListener("resize", onResize);
    };
  }, [onComplete]);

  if (!active) return null;

  return (
    <div
      ref={rootRef}
      className="site-intro fixed inset-0 z-[200]"
      role="presentation"
      aria-hidden="true"
    >
      <div
        data-intro="veil"
        className="absolute inset-0 flex min-h-[100svh] items-center justify-center bg-void"
        style={{
          padding:
            "env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px)",
        }}
      >
        <div className="absolute inset-0 overflow-hidden bg-void">
          <canvas
            ref={starsRef}
            data-intro="stars"
            className="absolute inset-0 h-full w-full opacity-0"
          />

          <div data-intro="nebula" className="intro-nebula opacity-0" />

          <div className="absolute inset-0 flex items-center justify-center">
            <div
              data-intro="iris"
              className="relative flex h-[min(58vw,22rem)] w-[min(58vw,22rem)] items-center justify-center opacity-0 sm:h-[min(48vw,26rem)] sm:w-[min(48vw,26rem)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/brand/logo-iris-transparent.png"
                alt=""
                width={800}
                height={800}
                decoding="async"
                fetchPriority="high"
                className="h-full w-full object-contain"
                style={{
                  filter: "drop-shadow(0 0 40px rgba(123,130,184,0.22))",
                }}
              />
              <div
                data-intro="chrome"
                className="intro-chrome-ring pointer-events-none absolute inset-[-6%] opacity-0"
              />
            </div>
          </div>

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 65% 55% at 50% 48%, transparent 35%, rgba(7,8,10,0.55) 100%)",
            }}
          />
        </div>

        <div
          data-intro="brand"
          className="relative z-10 flex items-center justify-center px-6 opacity-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brand/logo-lockup.png?v=4"
            alt=""
            width={1200}
            height={431}
            decoding="async"
            fetchPriority="high"
            className="h-auto w-[min(82vw,28rem)] object-contain"
            style={{
              filter: "drop-shadow(0 10px 32px rgba(0,0,0,0.6))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
