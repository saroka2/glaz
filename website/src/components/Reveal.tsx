"use client";

import {
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const EASE = "power3.out";
const DURATION = 0.55;
const TRAVEL_DESKTOP = 28;
const TRAVEL_MOBILE = 16;

type RevealProps = {
  children: ReactNode;
  className?: string;
  /**
   * directional (default): enter + exit with scroll direction — replays every time.
   * once: kept for rare one-shot shells; prefer directional.
   */
  mode?: "directional" | "once";
  delay?: number;
  as?: ElementType;
} & Omit<ComponentPropsWithoutRef<"div">, "children" | "className">;

function inEnterZone(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  return rect.top < vh * 0.9 && rect.bottom > vh * 0.12;
}

/**
 * After layout jumps / programmatic scroll (accordion, deep-links),
 * refresh ScrollTrigger and force-show reveals currently in view.
 * Without this, directional hide can leave opacity:0 forever.
 */
export function syncVisibleReveals() {
  ScrollTrigger.refresh();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;
  document.querySelectorAll<HTMLElement>(".scroll-reveal").forEach((el) => {
    if (inEnterZone(el)) {
      gsap.set(el, { opacity: 1, y: 0 });
    }
  });
}

/**
 * Scroll reveal — transform + opacity only.
 * Purpose: spatial continuity while scrolling (marketing).
 * Down → enter from below / exit up; up → enter from above / exit down.
 *
 * Prod fix: after hydration/layout, refresh ScrollTrigger and force-show
 * anything already in the viewport (otherwise opacity stays 0 on Vercel).
 */
export function Reveal({
  children,
  className = "",
  mode = "directional",
  delay = 0,
  as: Tag = "div",
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const travel = window.matchMedia("(max-width: 767px)").matches
      ? TRAVEL_MOBILE
      : TRAVEL_DESKTOP;
    let syncTimer = 0;

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(el, { opacity: 1, y: 0, clearProps: "transform" });
        return;
      }

      if (mode === "once") {
        // Opacity + y only — never filter:blur (leaves soft logo/buttons on mobile).
        gsap.fromTo(
          el,
          { opacity: 0, y: Math.min(22, travel) },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            delay,
            ease: EASE,
            immediateRender: false,
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
              invalidateOnRefresh: true,
            },
            onComplete: () => {
              gsap.set(el, { clearProps: "transform" });
            },
          },
        );
        return;
      }

      gsap.set(el, { clearProps: "filter" });
      gsap.set(el, { opacity: 0, y: travel });

      const show = (fromY: number) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: fromY },
          {
            opacity: 1,
            y: 0,
            duration: DURATION,
            delay,
            ease: EASE,
            overwrite: "auto",
          },
        );
      };

      const hide = (toY: number) => {
        gsap.to(el, {
          opacity: 0,
          y: toY,
          duration: DURATION * 0.85,
          ease: EASE,
          overwrite: "auto",
        });
      };

      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        end: "bottom 12%",
        invalidateOnRefresh: true,
        onEnter: () => show(travel),
        onLeave: () => {
          if (!inEnterZone(el)) hide(-travel);
        },
        onEnterBack: () => show(-travel),
        onLeaveBack: () => {
          if (!inEnterZone(el)) hide(travel);
        },
      });
    }, el);

    const sync = () => {
      ScrollTrigger.refresh();
      if (reduced) return;
      if (mode === "directional" && inEnterZone(el)) {
        gsap.set(el, { opacity: 1, y: 0 });
      }
    };

    requestAnimationFrame(sync);
    window.addEventListener("load", sync, { once: true });
    window.addEventListener("reveal:sync", sync);
    syncTimer = window.setTimeout(sync, 450);

    return () => {
      window.clearTimeout(syncTimer);
      window.removeEventListener("load", sync);
      window.removeEventListener("reveal:sync", sync);
      ctx.revert();
    };
  }, [mode, delay]);

  return (
    <Tag ref={ref} className={`scroll-reveal ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  );
}
