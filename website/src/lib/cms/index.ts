import type {
  CertificateConfig,
  City,
  CityId,
  FaqItem,
  GalleryItem,
  HomepageContent,
  ProcessStep,
  ProductItem,
  ReviewsConfig,
  ServiceItem,
} from "@/lib/types";
import {
  certificateConfig,
  cities,
  faq,
  gallery,
  homepage,
  processSteps,
  products,
  reviewsConfig,
  services,
  settings,
} from "@/lib/cms/mock-data";

type CmsSettings = Omit<typeof settings, "default_city"> & {
  default_city: CityId;
};

export type SiteContent = {
  cities: City[];
  homepage: HomepageContent;
  gallery: GalleryItem[];
  services: ServiceItem[];
  products: ProductItem[];
  certificates: CertificateConfig;
  processSteps: ProcessStep[];
  faq: FaqItem[];
  reviewsConfig: ReviewsConfig[];
  settings: CmsSettings;
};

export function getCertificateConfig(): CertificateConfig {
  return {
    ...certificateConfig,
    designs: certificateConfig.designs.filter((d) => d.is_active),
  };
}

export async function getSiteContent(): Promise<SiteContent> {
  return {
    cities: cities.filter((c) => c.is_active),
    homepage,
    gallery: gallery.filter((g) => g.is_active),
    services: services.filter((s) => s.is_active),
    products: products.filter((p) => p.is_active),
    certificates: getCertificateConfig(),
    processSteps: processSteps.filter((p) => p.is_active),
    faq: faq.filter((f) => f.is_active),
    reviewsConfig,
    settings,
  };
}
