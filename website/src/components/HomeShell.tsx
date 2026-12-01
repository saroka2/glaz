"use client";

import { CityProvider } from "@/context/CityContext";
import { CartProvider } from "@/context/CartContext";
import { CartDrawer } from "@/components/CartDrawer";
import { CookieNotice } from "@/components/CookieNotice";
import { DesktopLanding } from "@/components/DesktopLanding";
import { MobileLanding } from "@/components/MobileLanding";
import { useViewportMode } from "@/hooks/useViewportMode";
import type { SheetsBundle } from "@/lib/cms/sheets-adapter";

export function HomeShell({ content }: { content: SheetsBundle }) {
  const { isMobile } = useViewportMode();

  return (
    <CartProvider>
      <CityProvider cities={content.cities} defaultCityId={content.settings.default_city}>
        {isMobile ? (
          <MobileLanding content={content} />
        ) : (
          <DesktopLanding content={content} />
        )}
        <CartDrawer />
        <CookieNotice />
      </CityProvider>
    </CartProvider>
  );
}
