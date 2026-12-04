"use client";

import { Button } from "@/components/ui/Button";

/** Bottom book bar — rounded liquid-glass plaque over page content. */
export function MobileStickyBook() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] w-full max-w-full box-border pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-3 md:hidden">
      <div
        className="pointer-events-auto mx-auto flex max-w-lg items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-2 shadow-[0_-8px_40px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl supports-[backdrop-filter]:bg-white/[0.08]"
        style={{
          WebkitBackdropFilter: "blur(28px) saturate(1.35)",
          backdropFilter: "blur(28px) saturate(1.35)",
        }}
      >
        <Button href="#booking" className="w-full !rounded-full">
          Записаться
        </Button>
      </div>
    </div>
  );
}
