"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type AtmospherePlace = "start" | "mid" | "end";

/**
 * Idle void for a marketing section: slow nebula spin, drifting stars.
 * Content stays still. The layer never takes clicks.
 * `place` only shifts the glow so neighbours are not the same stamp.
 * `scrollDrive` (optional): parallax shells scrubbed to a section trigger.
 */
export function SectionAtmosphere({
  place = "start",
  scrollDrive = false,
  soft = false,
}: {
  place?: AtmospherePlace;
  /** When true, parallax shells follow the nearest section ancestor's scroll. */
  scrollDrive?: boolean;
  /** Lighter veil/nebula so stars read over full-bleed video without muddying it. */
  soft?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let onScreen = true;
    const sync = () => {
      root.toggleAttribute("data-paused", !onScreen || document.hidden);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { threshold: 0, rootMargin: "120px" },
    );
    io.observe(root);

    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !scrollDrive) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const section = root.closest("section");
    if (!section) return;

    const far = root.querySelector<HTMLElement>("[data-parallax='far']");
    const near = root.querySelector<HTMLElement>("[data-parallax='near']");
    const glow = root.querySelector<HTMLElement>("[data-parallax='glow']");
    const vignette = section.querySelector<HTMLElement>("[data-services-vignette]");
    const rail = section.querySelector<HTMLElement>("[data-services-rail]");

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.45,
        onUpdate: (self) => {
          const p = self.progress;
          // Direct style — never CSS vars on the section (many children).
          if (far) far.style.transform = `translate3d(0, ${p * -6}% , 0)`;
          if (near) near.style.transform = `translate3d(0, ${p * -12}% , 0)`;
          if (glow) glow.style.transform = `translate3d(0, ${p * -4}% , 0)`;
          if (vignette) vignette.style.opacity = String(0.18 + p * 0.42);
          if (rail) {
            rail.style.transform = `scaleY(${0.12 + p * 0.88})`;
            rail.style.opacity = String(0.25 + p * 0.55);
          }
        },
      });
    }, section);

    return () => ctx.revert();
  }, [scrollDrive]);

  return (
    <div
      ref={rootRef}
      className="section-atmosphere"
      data-place={place}
      data-scroll-drive={scrollDrive ? "true" : undefined}
      data-soft={soft ? "true" : undefined}
      aria-hidden="true"
    >
      <div className="atmosphere-parallax" data-parallax="far">
        <div className="atmosphere-stars" />
      </div>
      <div className="atmosphere-parallax" data-parallax="near">
        <div className="atmosphere-twinkle" />
      </div>
      <div className="atmosphere-parallax" data-parallax="glow">
        <div className="atmosphere-nebula" />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/brand/logo-iris-transparent.png"
        alt=""
        width={640}
        height={640}
        decoding="async"
        loading="lazy"
        className="atmosphere-iris"
      />
      <div className="atmosphere-veil" />
    </div>
  );
}
