"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BrandLogo } from "@/components/BrandLogo";
import { CitySwitcher } from "@/components/CitySwitcher";
import { Button } from "@/components/ui/Button";

const links = [
  { href: "#gallery", label: "Галерея" },
  { href: "#services", label: "Услуги" },
  { href: "#aura", label: "Аура" },
  { href: "#know", label: "Важно" },
  { href: "#process", label: "Процесс" },
  { href: "#contacts", label: "Контакты" },
];

export function Header({ compact = false }: { compact?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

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

  return (
    <header
      className={`site-header fixed inset-x-0 top-0 z-50 ${
        scrolled || open ? "is-scrolled" : ""
      } ${open ? "is-menu-open" : ""}`}
    >
      <div className="site-header__frost" aria-hidden="true" />
      <div
        className={`site-header__bar container-page flex items-center justify-between gap-3 ${
          compact ? "h-14" : "h-[var(--header-h)]"
        }`}
      >
        <a
          href="#top"
          aria-label="Твой взгляд"
          className="site-header__brand flex shrink-0 items-center focus-ring rounded-sm min-w-0"
        >
          <BrandLogo size={compact ? "sm" : "md"} priority />
        </a>

        {compact ? (
          <div className="min-w-0 flex-1 px-1">
            <CitySwitcher dense fullWidth />
          </div>
        ) : (
          <nav
            className="site-header__nav hidden lg:flex"
            aria-label="Основная навигация"
          >
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="site-header__link focus-ring"
              >
                {link.label}
              </a>
            ))}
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

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="border-t border-[var(--hairline)] bg-void lg:hidden"
          >
            <div className="container-page flex flex-col gap-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {!compact ? <CitySwitcher fullWidth /> : null}
              <nav className="flex flex-col gap-1 text-lg">
                {links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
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
