"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * Mobile bottom dock — glass pill with frost on a separate layer
 * (avoids backdrop-filter blurring logo/labels on Chromium mobile).
 */
const DOCK_LINKS = [
  { href: "#gallery", label: "глаза", sections: ["gallery"] },
  { href: "#services", label: "цены", sections: ["services", "formats"] },
  { href: "#aura", label: "аура", sections: ["aura"] },
  {
    href: "#certificates",
    label: "сертиф.",
    ariaLabel: "сертификаты",
    sections: ["certificates"],
  },
  {
    href: "#contacts",
    label: "прочее",
    sections: ["contacts", "know", "process", "reviews", "faq", "booking"],
  },
] as const;

type DockHref = (typeof DOCK_LINKS)[number]["href"];

function sectionToHref(sectionId: string): DockHref | null {
  for (const link of DOCK_LINKS) {
    if ((link.sections as readonly string[]).includes(sectionId)) {
      return link.href;
    }
  }
  return null;
}

export function MobileStickyBook() {
  const [active, setActive] = useState<DockHref | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const nodes = DOCK_LINKS.flatMap((link) =>
      link.sections
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => Boolean(el)),
    );
    if (nodes.length === 0) return;

    const visible = new Map<string, number>();

    const pickActive = () => {
      let bestId: string | null = null;
      let bestRatio = 0;
      for (const [id, ratio] of visible) {
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestId = id;
        }
      }
      if (!bestId) return;
      const href = sectionToHref(bestId);
      if (href) setActive(href);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (entry.isIntersecting && entry.intersectionRatio > 0) {
            visible.set(id, entry.intersectionRatio);
          } else {
            visible.delete(id);
          }
        }
        pickActive();
      },
      {
        /* Favor the band just under the header — Instagram-like “where you are” */
        rootMargin: "-18% 0px -55% 0px",
        threshold: [0, 0.15, 0.35, 0.55, 0.75, 1],
      },
    );

    for (const el of nodes) io.observe(el);

    const onHash = () => {
      const hash = window.location.hash;
      if (hash === "#services-aura") {
        setActive("#services");
        return;
      }
      const match = DOCK_LINKS.find((l) => l.href === hash);
      if (match) setActive(match.href);
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);

    return () => {
      io.disconnect();
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, []);

  return (
    <div className="mobile-dock-shell pointer-events-none fixed inset-x-0 bottom-0 z-[60] md:hidden">
      <nav
        aria-label="Быстрая навигация"
        className="mobile-dock pointer-events-auto relative mx-auto flex w-full max-w-[min(100%,28rem)] items-center gap-0.5 rounded-full border border-white/22 py-1.5 pl-1.5 pr-1.5 shadow-[0_-10px_36px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)]"
      >
        <div className="mobile-dock__frost" aria-hidden="true" />
        <a
          href="#top"
          className="mobile-dock__logo pressable focus-ring relative z-[1] shrink-0 overflow-hidden rounded-full select-none [-webkit-touch-callout:none]"
          aria-label="Твой взгляд — наверх"
          onClick={() => setActive(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brand/logo-circle.png?v=2"
            alt=""
            width={1040}
            height={1008}
            decoding="async"
            className="h-11 w-11 object-cover"
            draggable={false}
          />
        </a>

        <ul className="relative z-[1] flex min-w-0 flex-1 items-center justify-around gap-0.5">
          {DOCK_LINKS.map((link) => {
            const isActive = active === link.href;
            return (
              <li key={link.href} className="min-w-0">
                <a
                  href={link.href}
                  aria-current={isActive ? "true" : undefined}
                  aria-label={"ariaLabel" in link ? link.ariaLabel : undefined}
                  className={`mobile-dock__link pressable focus-ring relative block rounded-full px-1.5 py-2 text-center text-[0.72rem] leading-none touch-manipulation select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] min-[380px]:text-[0.8rem] sm:px-2 sm:text-[0.88rem] ${
                    isActive ? "is-active" : ""
                  }`}
                  onClick={() => setActive(link.href)}
                >
                  {isActive ? (
                    reduceMotion ? (
                      <span
                        className="mobile-dock__pill"
                        aria-hidden="true"
                      />
                    ) : (
                      <motion.span
                        layoutId="mobile-dock-pill"
                        className="mobile-dock__pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        aria-hidden="true"
                      />
                    )
                  ) : null}
                  <span className="relative z-[1]">{link.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
