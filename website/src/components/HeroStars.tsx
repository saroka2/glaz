"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  twinkle: number;
  phase: number;
};

const STAR_COUNT = 12;

function createStar(w: number, h: number, fromBottom: boolean): Star {
  return {
    x: Math.random() * w,
    y: fromBottom ? h + Math.random() * h * 0.35 : Math.random() * h,
    r: 0.6 + Math.random() * 1.35,
    speed: 12 + Math.random() * 20,
    drift: (Math.random() - 0.5) * 7,
    twinkle: 0.35 + Math.random() * 0.65,
    phase: Math.random() * Math.PI * 2,
  };
}

export function HeroStars({ enabled }: { enabled: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let stars: Star[] = [];
    let raf = 0;
    let last = performance.now();
    let running = true;
    let visible = true;
    let pageVisible = document.visibilityState === "visible";

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const { width, height } = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: STAR_COUNT }, () => createStar(width, height, false));
    };

    const draw = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(draw);
      if (!visible || !pageVisible) {
        last = now;
        return;
      }

      const parent = canvas.parentElement;
      if (!parent) return;

      const { width, height } = parent.getBoundingClientRect();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        star.y -= star.speed * dt;
        star.x += star.drift * dt;
        star.phase += dt * star.twinkle;

        if (star.y < -8 || star.x < -12 || star.x > width + 12) {
          Object.assign(star, createStar(width, height, true));
          continue;
        }

        const rise = 1 - star.y / height;
        const heightFade = Math.pow(1 - Math.min(1, Math.max(0, rise)), 1.35);
        const twinkle = 0.7 + 0.3 * Math.sin(star.phase);
        const alpha = heightFade * twinkle * 0.8;

        if (alpha < 0.02) continue;

        ctx.beginPath();
        ctx.fillStyle = `rgba(232, 234, 238, ${alpha})`;
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();

        if (star.r > 1.35) {
          ctx.beginPath();
          ctx.fillStyle = `rgba(232, 234, 238, ${alpha * 0.2})`;
          ctx.arc(star.x, star.y, star.r * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) last = performance.now();
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      if (pageVisible) last = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      io.disconnect();
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-[1]"
      aria-hidden="true"
    />
  );
}
