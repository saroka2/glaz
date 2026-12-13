"use client";

/**
 * Mobile bottom dock — glass pill with frost on a separate layer
 * (avoids backdrop-filter blurring logo/labels on Chromium mobile).
 */
const DOCK_LINKS = [
  { href: "#gallery", label: "глаза" },
  { href: "#services", label: "цены" },
  { href: "#aura", label: "аура" },
  { href: "#certificates", label: "сертификаты" },
  { href: "#contacts", label: "прочее" },
] as const;

export function MobileStickyBook() {
  return (
    <div className="mobile-dock-shell pointer-events-none fixed inset-x-0 bottom-0 z-[60] md:hidden">
      <nav
        aria-label="Быстрая навигация"
        className="mobile-dock pointer-events-auto relative mx-auto flex max-w-lg items-center gap-1 rounded-full border border-white/22 py-1.5 pl-1.5 pr-2 shadow-[0_-10px_36px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)]"
      >
        <div className="mobile-dock__frost" aria-hidden="true" />
        <a
          href="#top"
          className="mobile-dock__logo pressable focus-ring relative z-[1] shrink-0 overflow-hidden rounded-full select-none [-webkit-touch-callout:none]"
          aria-label="Твой взгляд — наверх"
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
          {DOCK_LINKS.map((link) => (
            <li key={link.href} className="min-w-0">
              <a
                href={link.href}
                className="mobile-dock__link pressable focus-ring block truncate rounded-full px-1 py-2.5 text-center text-[0.82rem] leading-none text-pearl touch-manipulation select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] sm:px-1.5 sm:text-[0.9rem]"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
