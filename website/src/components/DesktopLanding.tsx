"use client";

import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Concept } from "@/components/Concept";
import { Gallery } from "@/components/Gallery";
import { InfoHighlights } from "@/components/InfoHighlights";
import { Services } from "@/components/Services";
import { PrintFormats } from "@/components/PrintFormats";
import { Process } from "@/components/Process";
import { Certificates } from "@/components/Certificates";
import { Outbound } from "@/components/Outbound";
import { Reviews } from "@/components/Reviews";
import { Faq } from "@/components/Faq";
import { Contacts } from "@/components/Contacts";
import { BookingForm } from "@/components/BookingForm";
import { FinalCta } from "@/components/FinalCta";
import { Footer } from "@/components/Footer";
import { GeoPrompt } from "@/components/GeoPrompt";
import type { SheetsBundle } from "@/lib/cms/sheets-adapter";

/** Wide-screen cinematic composition — not a stretched mobile layout. */
export function DesktopLanding({ content }: { content: SheetsBundle }) {
  return (
    <div className="desktop-experience" data-experience="desktop">
      <Header />
      <main id="main">
        <Hero content={content.homepage} variant="desktop" />
        <Concept />
        <Gallery items={content.gallery} variant="desktop" />
        <Services services={content.services} products={content.products} />
        <PrintFormats />
        <Certificates items={content.certificates} />
        <Contacts />
        <FinalCta content={content.homepage} />
        <InfoHighlights items={content.gallery} variant="desktop" />
        <Process steps={content.processSteps} />
        {content.settings.outbound_shooting_enabled ? <Outbound /> : null}
        <Reviews config={content.reviewsConfig} />
        <Faq items={content.faq} />
        <BookingForm services={content.services} products={content.products} />
      </main>
      <Footer cities={content.cities} />
      <GeoPrompt />
    </div>
  );
}
