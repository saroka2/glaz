"use client";

import { CityProvider } from "@/context/CityContext";
import { CookieNotice } from "@/components/CookieNotice";
import { DesktopLanding } from "@/components/DesktopLanding";
import { MobileLanding } from "@/components/MobileLanding";
import { SiteIntro } from "@/components/SiteIntro";
import { useViewportMode } from "@/hooks/useViewportMode";
import type { SheetsBundle } from "@/lib/cms/sheets-adapter";

export function HomeShell({ content }: { content: SheetsBundle }) {
  const { isMobile, ready } = useViewportMode();

  return (
    <CityProvider cities={content.cities} defaultCityId={content.settings.default_city}>
      <SiteIntro />
      {/* Mount after viewport resolve — avoids SSR desktop tree flashing on phone */}
      {ready ? (
        isMobile ? (
          <MobileLanding content={content} />
        ) : (
          <DesktopLanding content={content} />
        )
      ) : (
        <div className="min-h-svh bg-void" aria-hidden="true" />
      )}
      <CookieNotice />
    </CityProvider>
  );
}
