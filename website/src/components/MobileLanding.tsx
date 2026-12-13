"use client";

import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Gallery } from "@/components/Gallery";
import { InfoHighlights } from "@/components/InfoHighlights";
import { Services } from "@/components/Services";
import { AuraSection } from "@/components/AuraSection";
import { PrintFormats } from "@/components/PrintFormats";
import { Process } from "@/components/Process";
import { ProcessOutboundBand } from "@/components/ProcessOutboundBand";
import { Certificates } from "@/components/Certificates";
import { Reviews } from "@/components/Reviews";
import { Faq } from "@/components/Faq";
import { Contacts } from "@/components/Contacts";
import { BookingForm } from "@/components/BookingForm";
import { FinalCta } from "@/components/FinalCta";
import { Footer } from "@/components/Footer";
import { GeoPrompt } from "@/components/GeoPrompt";
import { MobileStickyBook } from "@/components/MobileStickyBook";
import type { SiteContent } from "@/lib/cms";

/** Phone-first composition: vertical rhythm, touch targets, light motion. */
export function MobileLanding({ content }: { content: SiteContent }) {
  return (
    <div
      className="mobile-experience pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))]"
      data-experience="mobile"
    >
      <Header compact />
      <main id="main">
        <Hero content={content.homepage} variant="mobile" />
        <Gallery items={content.gallery} variant="mobile" />
        <Services services={content.services} products={content.products} />
        <AuraSection />
        <PrintFormats />
        <Certificates config={content.certificates} />
        <Contacts />
        <FinalCta content={content.homepage} />
        <InfoHighlights items={content.gallery} variant="mobile" />
        {content.settings.outbound_shooting_enabled ? (
          <ProcessOutboundBand steps={content.processSteps} variant="mobile" />
        ) : (
          <Process steps={content.processSteps} />
        )}
        <Reviews config={content.reviewsConfig} />
        <Faq items={content.faq} />
        <BookingForm services={content.services} />
      </main>
      <Footer cities={content.cities} />
      <GeoPrompt />
      <MobileStickyBook />
    </div>
  );
}
