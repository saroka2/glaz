"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BrandLogo } from "@/components/BrandLogo";
import { CitySwitcher } from "@/components/CitySwitcher";
import { Button } from "@/components/ui/Button";

const links = [
  { href: "#gallery", label: "Галерея", sections: ["gallery"] },
  { href: "#services", label: "Услуги", sections: ["services", "formats"] },
  { href: "#aura", label: "Аура", sections: ["aura"] },
  { href: "#certificates", label: "Сертификаты", sections: ["certificates"] },
  { href: "#contacts", label: "Контакты", sections: ["contacts"] },
  { href: "#know", label: "Важно", sections: ["know"] },
  { href: "#process", label: "Процесс", sections: ["process", "outbound"] },
] as const;

type NavHref = (typeof links)[number]["href"];

function sectionToHref(sectionId: string): NavHref | null {
  for (const link of links) {
    if ((link.sections as readonly string[]).includes(sectionId)) {
      return link.href;
    }
  }
  return null;
}

export function Header({ compact = false }: { compact?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<NavHref | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Desktop nav scroll-spy — sliding pill tracks the section in view.
  useEffect(() => {
    if (compact) return;

    const nodes = links.flatMap((link) =>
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
      const match = links.find((l) => l.href === hash);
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
  }, [compact]);

  return (
    <header
      className={`site-header fixed inset-x-0 top-0 z-50 ${
        scrolled || open ? "is-scrolled" : ""
      } ${open ? "is-menu-open" : ""}`}
    >
      <div
        className={`site-header__chrome relative ${
          compact ? "h-14" : "h-[var(--header-h)]"
        }`}
      >
        <div className="site-header__frost" aria-hidden="true" />
        <div className="site-header__bar container-page relative z-[1] flex h-full items-center justify-between gap-3">
          <a
            href="#top"
            aria-label="Твой взгляд"
            className="site-header__brand flex shrink-0 items-center focus-ring rounded-sm min-w-0"
            onClick={() => setActive(null)}
          >
            <BrandLogo size={compact ? "sm" : "md"} priority />
          </a>

          {compact ? (
            <div className="min-w-0 flex-1 px-1">
              <CitySwitcher dense fullWidth />
            </div>
          ) : (
            <nav
              className="site-header__nav relative hidden lg:flex"
              aria-label="Основная навигация"
            >
              {links.map((link) => {
                const isActive = active === link.href;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? "true" : undefined}
                    className={`site-header__link focus-ring ${
                      isActive ? "is-active" : ""
                    }`}
                    onClick={() => setActive(link.href)}
                  >
                    {isActive ? (
                      reduceMotion ? (
                        <span className="site-header__pill" aria-hidden="true" />
                      ) : (
                        <motion.span
                          layoutId="site-header-nav-pill"
                          className="site-header__pill"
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
                );
              })}
            </nav>
          )}

          <div className="site-header__actions flex shrink-0 items-center gap-2.5">
            {!compact && (
              <>
                <div className="site-header__city hidden md:block">
                  <CitySwitcher />
                </div>
                <Button
                  href="#booking"
                  className="site-header__cta hidden lg:inline-flex !py-2.5 !px-5"
                >
                  Записаться
                </Button>
              </>
            )}
            <button
              type="button"
              className={`${compact ? "inline-flex" : "lg:hidden"} pressable focus-ring rounded-full border border-[var(--hairline)] bg-white/[0.06] px-3.5 py-2 text-sm text-pearl min-h-10 select-none [-webkit-touch-callout:none]`}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? "Закрыть" : "Меню"}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="site-header__menu relative z-[1] max-h-[min(70svh,32rem)] overflow-y-auto border-t border-[var(--hairline)] bg-void lg:hidden"
          >
            <div className="container-page flex flex-col gap-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {!compact ? <CitySwitcher fullWidth /> : null}
              <nav className="flex flex-col gap-1 text-lg">
                {links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => {
                      setActive(link.href);
                      setOpen(false);
                    }}
                    className="pressable rounded-lg px-1 py-3 text-pearl focus-ring"
                  >
                    {link.label === "Важно" ? "Важно знать" : link.label}
                  </a>
                ))}
              </nav>
              <Button
                href="#booking"
                onClick={() => setOpen(false)}
                className="w-full"
              >
                Записаться
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
