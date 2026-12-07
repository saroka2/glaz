"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BrandLogo } from "@/components/BrandLogo";
import { CitySwitcher } from "@/components/CitySwitcher";
import { Button } from "@/components/ui/Button";

const links = [
  { href: "#gallery", label: "Галерея" },
  { href: "#services", label: "Услуги" },
  { href: "#know", label: "Важно знать" },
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
      className={`fixed inset-x-0 top-0 z-50 transition-[background,border-color,backdrop-filter] duration-300 ${
        scrolled || open
          ? "border-b border-[var(--hairline)] bg-void/65 backdrop-blur-2xl supports-[backdrop-filter]:bg-void/55"
          : "bg-transparent"
      }`}
    >
      <div
        className={`container-page flex items-center justify-between gap-3 ${
          compact ? "h-14" : "h-[var(--header-h)]"
        }`}
      >
        <a
          href="#top"
          aria-label="Твой взгляд"
          className="flex shrink-0 items-center focus-ring rounded-sm min-w-0"
        >
          <BrandLogo size={compact ? "sm" : "md"} priority />
        </a>

        {compact ? (
          <div className="min-w-0 flex-1 px-1">
            <CitySwitcher dense fullWidth />
          </div>
        ) : (
          <nav className="hidden lg:flex items-center gap-7 text-sm text-mist">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="nav-link transition-colors duration-200 ease-[var(--ease-out)] focus-ring rounded-sm"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-2">
          {!compact && (
            <>
              <div className="hidden md:block">
                <CitySwitcher />
              </div>
              <Button href="#booking" className="hidden lg:inline-flex !py-2.5 !px-5">
                Записаться
              </Button>
            </>
          )}
          <button
            type="button"
            className={`${compact ? "inline-flex" : "lg:hidden"} pressable focus-ring rounded-full border border-[var(--hairline)] px-3 py-2 text-sm text-pearl min-h-11`}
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
            className="border-t border-[var(--hairline)] bg-void/95 backdrop-blur-xl lg:hidden"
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
                    {link.label}
                  </a>
                ))}
              </nav>
              <Button href="#booking" onClick={() => setOpen(false)} className="w-full">
                Записаться
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
