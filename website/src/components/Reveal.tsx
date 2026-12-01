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
const TRAVEL = 28;

type RevealProps = {
  children: ReactNode;
  className?: string;
  /**
   * directional (default): bars slide with scroll direction.
   * once: one-shot fade-up for large section shells.
   */
  mode?: "directional" | "once";
  delay?: number;
  as?: ElementType;
} & Omit<ComponentPropsWithoutRef<"div">, "children" | "className">;

/**
 * Scroll reveal — transform + opacity only.
 * Purpose: spatial continuity while scrolling (marketing).
 * Down → enter from below / exit up; up → enter from above / exit down.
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

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.fromTo(
          el,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.2,
            delay,
            ease: EASE,
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              once: true,
            },
          },
        );
        return;
      }

      if (mode === "once") {
        gsap.fromTo(
          el,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            delay,
            ease: EASE,
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
            clearProps: "transform",
          },
        );
        return;
      }

      gsap.set(el, { opacity: 0, y: TRAVEL });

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
        onEnter: () => show(TRAVEL),
        onLeave: () => hide(-TRAVEL),
        onEnterBack: () => show(-TRAVEL),
        onLeaveBack: () => hide(TRAVEL),
      });
    }, el);

    return () => ctx.revert();
  }, [mode, delay]);

  return (
    <Tag ref={ref} className={`scroll-reveal ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  );
}
