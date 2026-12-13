"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ProcessStep } from "@/lib/types";

gsap.registerPlugin(ScrollTrigger);

/** Non-uniform chain delays — tightens as the sequence settles. */
const STEP_DELAYS = [0, 0.14, 0.26, 0.36, 0.44] as const;
const EASE = "power3.out";

type Props = {
  steps: ProcessStep[];
  /** Glass cards in process-outbound band vs plain Process section */
  variant?: "glass" | "plain";
  className?: string;
};

/**
 * Process steps 01→02→… enter as one causal chain on scroll.
 * Lead = first step; later steps overlap with shorter travel.
 */
export function ProcessSteps({
  steps,
  variant = "glass",
  className = "",
}: Props) {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = Array.from(
      list.querySelectorAll<HTMLElement>("[data-process-step]"),
    );
    const links = Array.from(
      list.querySelectorAll<HTMLElement>("[data-process-link]"),
    );
    const nums = Array.from(
      list.querySelectorAll<HTMLElement>("[data-process-num]"),
    );

    if (reduced) {
      gsap.set([...cards, ...links, ...nums], {
        opacity: 1,
        clearProps: "transform",
      });
      return;
    }

    const verticalChain = window.matchMedia("(max-width: 767px)").matches;

    const ctx = gsap.context(() => {
      cards.forEach((card, i) => {
        const travel = Math.max(12, 28 - i * 4);
        gsap.set(card, { opacity: 0, y: travel, scale: 0.96 });
      });
      gsap.set(nums, { opacity: 0, y: 8 });
      gsap.set(links, {
        opacity: 0,
        scaleX: verticalChain ? 1 : 0,
        scaleY: verticalChain ? 0 : 1,
        transformOrigin: verticalChain ? "top center" : "left center",
      });

      const tl = gsap.timeline({
        defaults: { ease: EASE },
        scrollTrigger: {
          trigger: list,
          start: "top 82%",
          end: "bottom 18%",
          // Play in, reverse out — same chain every time you scroll past.
          toggleActions: "play reverse play reverse",
          invalidateOnRefresh: true,
        },
      });

      cards.forEach((card, i) => {
        const delay = STEP_DELAYS[Math.min(i, STEP_DELAYS.length - 1)]!;

        tl.to(
          card,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.55,
          },
          delay,
        );

        const num = nums[i];
        if (num) {
          tl.to(
            num,
            {
              opacity: 1,
              y: 0,
              duration: 0.4,
            },
            delay,
          );
        }

        // Connector draws toward the next step as it begins to appear.
        const link = links[i];
        if (link) {
          const nextDelay =
            STEP_DELAYS[Math.min(i + 1, STEP_DELAYS.length - 1)] ?? delay + 0.12;
          tl.to(
            link,
            {
              opacity: 1,
              scaleX: 1,
              scaleY: 1,
              duration: 0.4,
              ease: "power2.out",
            },
            Math.max(delay + 0.2, nextDelay - 0.06),
          );
        }
      });
    }, list);

    const sync = () => ScrollTrigger.refresh();
    requestAnimationFrame(sync);
    const t = window.setTimeout(sync, 400);

    return () => {
      window.clearTimeout(t);
      ctx.revert();
    };
  }, [steps]);

  return (
    <ol
      ref={listRef}
      className={
        variant === "glass"
          ? `process-outbound-cells process-steps mt-12 grid gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-4 lg:gap-10 ${className}`
          : `process-steps mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4 ${className}`
      }
    >
      {steps.map((step, i) => (
        <li
          key={step.id}
          data-process-step
          className={
            variant === "glass"
              ? "process-outbound-cell process-steps__item"
              : "process-steps__item relative border-t border-[var(--hairline)] pt-5"
          }
        >
          {i < steps.length - 1 ? (
            <span
              data-process-link
              className="process-steps__link"
              aria-hidden
            />
          ) : null}
          <div className={variant === "glass" ? "process-outbound-glass" : undefined}>
            <span
              data-process-num
              className={
                variant === "glass"
                  ? "process-outbound-cell-num"
                  : "text-sm text-iris tabular-nums"
              }
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3
              className={
                variant === "glass"
                  ? "process-outbound-cell-title"
                  : "mt-3 text-lg text-pearl"
              }
            >
              {step.title}
            </h3>
            <p
              className={
                variant === "glass"
                  ? "process-outbound-cell-copy"
                  : "mt-3 text-sm text-mist leading-relaxed"
              }
            >
              {step.description}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
