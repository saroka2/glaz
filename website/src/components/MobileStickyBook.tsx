"use client";

/**
 * Mobile bottom dock — MemoriesUral-style glass pill.
 * Left: circular iris logo «Твой взгляд»; right: section shortcuts.
 */
const DOCK_LINKS = [
  { href: "#gallery", label: "глаза" },
  { href: "#services", label: "цены" },
  { href: "#certificates", label: "сертификаты" },
  { href: "#contacts", label: "прочее" },
] as const;

export function MobileStickyBook() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] w-full max-w-full box-border pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] pb-[max(0.65rem,env(safe-area-inset-bottom,0px))] pt-3 md:hidden">
      <nav
        aria-label="Быстрая навигация"
        className="mobile-dock pointer-events-auto mx-auto flex max-w-lg items-center gap-1 rounded-full border border-white/22 py-1.5 pl-1.5 pr-2 shadow-[0_-10px_36px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.2)]"
        style={{
          background: "rgba(12, 14, 18, 0.42)",
          WebkitBackdropFilter: "blur(28px) saturate(1.4)",
          backdropFilter: "blur(28px) saturate(1.4)",
        }}
      >
        <a
          href="#top"
          className="mobile-dock__logo pressable focus-ring relative shrink-0 overflow-hidden rounded-full"
          aria-label="Твой взгляд — наверх"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brand/logo-circle.png"
            alt=""
            width={1040}
            height={1008}
            decoding="async"
            className="h-11 w-11 object-cover"
            draggable={false}
          />
        </a>

        <ul className="flex min-w-0 flex-1 items-center justify-around gap-0.5">
          {DOCK_LINKS.map((link) => (
            <li key={link.href} className="min-w-0">
              <a
                href={link.href}
                className="mobile-dock__link pressable focus-ring block truncate rounded-full px-1.5 py-2.5 text-center text-[0.95rem] leading-none text-pearl touch-manipulation select-none [-webkit-tap-highlight-color:transparent] sm:text-[1.05rem] sm:px-2"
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
