/**
 * Maps Apps Script CMS export JSON → SheetsBundle.
 * Source: admin/apps-script doGet() payload.
 */

import type {
  CertificateItem,
  City,
  CityId,
  GalleryCategory,
  GalleryItem,
  HomepageContent,
  ProductItem,
  ServiceItem,
} from "@/lib/types";
import {
  certificates as mockCertificates,
  faq,
  gallery as mockGallery,
  homepage as mockHomepage,
  processSteps,
  reviewsConfig,
  settings as mockSettings,
} from "@/lib/cms/mock-data";

type Dict = Record<string, string>;

type CityExport = {
  branch?: Dict;
  price?: Dict[];
};

export type AppsScriptCmsPayload = {
  exported_at?: string;
  spreadsheet_id?: string;
  settings?: Dict;
  cities?: {
    ekb?: CityExport | null;
    tyumen?: CityExport | null;
  };
  price?: Dict[];
  gallery?: Dict[];
};

function truthy(v: unknown) {
  const s = String(v ?? "")
    .trim()
    .toUpperCase();
  return s === "TRUE" || s === "1" || s === "ДА" || s === "YES";
}

function num(v: unknown): number | null {
  const raw = String(v ?? "").trim();
  if (!raw) return null;
  const n = Number(raw.replace(/[^\d.,-]/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function pick(row: Dict, ...keys: string[]) {
  for (const key of keys) {
    if (row[key] != null && String(row[key]).trim() !== "") {
      return String(row[key]).trim();
    }
  }
  return "";
}

function mapCity(cityId: CityId, branch: Dict | undefined, fallback: City): City {
  if (!branch) return fallback;
  return {
    city_id: cityId,
    city_name: pick(branch, "city", "branch_name") || fallback.city_name,
    address: pick(branch, "address") || fallback.address,
    phone: pick(branch, "phone") || fallback.phone,
    email: pick(branch, "email") || fallback.email,
    working_hours: pick(branch, "working_hours") || fallback.working_hours,
    latitude: num(branch.latitude) ?? fallback.latitude,
    longitude: num(branch.longitude) ?? fallback.longitude,
    map_url:
      pick(branch, "route_url", "yandex_maps_url", "two_gis_url") ||
      fallback.map_url,
    two_gis_url: pick(branch, "two_gis_url") || fallback.two_gis_url,
    two_gis_widget: pick(branch, "two_gis_widget_id") || fallback.two_gis_widget,
    messenger_telegram: pick(branch, "telegram_url") || fallback.messenger_telegram,
    messenger_whatsapp: pick(branch, "whatsapp_url") || fallback.messenger_whatsapp,
    messenger_max:
      pick(branch, "max_url", "messenger_max") ||
      fallback.messenger_max ||
      "",
    studio_photo: (() => {
      const fromSheet = pick(branch, "photo_main");
      // Bust old cached asset; sheet may still say ekb-studio.jpg
      if (
        cityId === "ekb" &&
        (!fromSheet || fromSheet.includes("ekb-studio"))
      ) {
        return "/images/branches/ekb-mega-v2.jpg";
      }
      return fromSheet || fallback.studio_photo;
    })(),
    is_active: branch.is_active == null || branch.is_active === ""
      ? fallback.is_active
      : truthy(branch.is_active),
  };
}

function galleryCategory(raw: string): GalleryCategory {
  const s = raw.toLowerCase();
  if (s.includes("парн")) return "pair";
  if (s.includes("семе")) return "family";
  if (s.includes("детск")) return "kids";
  if (s.includes("продукт")) return "products";
  if (s.includes("инфо") || s.includes("важн")) return "info";
  return "individual";
}

function mapGallery(rows: Dict[] | undefined): GalleryItem[] {
  if (!rows?.length) {
    return mockGallery.filter((g) => g.is_active);
  }

  const fromSheet: GalleryItem[] = [];
  for (const row of rows) {
    const id = pick(row, "ID фотографии", "id");
    if (!id) continue;
    const active = truthy(pick(row, "Активность фотографии") || "TRUE");
    const inGallery = truthy(pick(row, "Использовать в галерее") || "TRUE");
    if (!active || !inGallery) continue;

    const image =
      pick(
        row,
        "Ссылка на увеличенную версию",
        "Ссылка на оригинальную фотографию",
      ) || "";
    const thumb = pick(row, "Ссылка на оптимизированную миниатюру") || image;
    const cityRaw = pick(row, "Город или ALL").toUpperCase();
    const city_id: CityId | "all" = cityRaw.includes("ТЮМЕН")
      ? "tyumen"
      : cityRaw.includes("ЕКАТ")
        ? "ekb"
        : "all";

    fromSheet.push({
      id,
      title: pick(row, "Название работы") || id,
      category: galleryCategory(pick(row, "Категория")),
      city_id,
      image_url: image,
      thumbnail_url: thumb,
      width: 1080,
      height: 1350,
      sort_order: num(pick(row, "Порядок отображения")) ?? 0,
      is_active: true,
      placement: "gallery",
    });
  }

  // Keep mock info/video cards that are not in the sheet
  const sheetIds = new Set(fromSheet.map((g) => g.id));
  const extras = mockGallery.filter(
    (g) =>
      g.is_active &&
      !sheetIds.has(g.id) &&
      (g.placement === "info" || Boolean(g.video_url) || g.category === "info"),
  );

  // Sheet rows reuse the same IDs as editorial info covers, but drop
  // video / carousel / placement. Prefer the catalog info metadata.
  const mockById = new Map(mockGallery.map((g) => [g.id, g]));
  const merged = [...fromSheet, ...extras].map((item) => {
    const mock = mockById.get(item.id);
    if (!mock) return item;
    const isInfo =
      mock.placement === "info" ||
      mock.category === "info" ||
      Boolean(mock.video_url) ||
      Boolean(mock.carousel_ids?.length);
    if (!isInfo) return item;
    return {
      ...item,
      title: mock.title || item.title,
      category: mock.category === "info" ? "info" : item.category,
      placement: mock.placement ?? "info",
      image_url: mock.image_url || item.image_url,
      thumbnail_url: mock.thumbnail_url || item.thumbnail_url,
      width: mock.width || item.width,
      height: mock.height || item.height,
      video_url: mock.video_url ?? item.video_url,
      video_start_delay_ms: mock.video_start_delay_ms ?? item.video_start_delay_ms,
      carousel_ids: mock.carousel_ids ?? item.carousel_ids,
    };
  });

  return merged;
}

/** Sheet «Блок» / category → keys used by BookingForm PRODUCT_GROUPS */
function productCategoryKey(raw: string): string {
  const s = raw.toLowerCase();
  if (s.includes("полароид")) return "print";
  if (s.includes("дополнит")) return "addon";
  if (s.includes("сувенир")) return "souvenir";
  if (s.includes("глянец")) return "glossy";
  if (s.includes("документ")) return "docs";
  if (s.includes("арт")) return "art";
  return "extra";
}

function mapPriceRows(
  cityId: CityId,
  rows: Dict[] | undefined,
): { services: ServiceItem[]; products: ProductItem[]; certificates: CertificateItem[] } {
  const services: ServiceItem[] = [];
  const products: ProductItem[] = [];
  const certificates: CertificateItem[] = [];
  if (!rows?.length) return { services, products, certificates };

  for (const row of rows) {
    const id = pick(row, "ID позиции", "ID", "id");
    if (!id) continue;
    if (!truthy(pick(row, "Отображение на сайте", "Показывать") || "TRUE")) continue;

    const category = pick(row, "Категория", "Блок");
    const name = pick(row, "Название услуги или продукта", "Название");
    const description = pick(row, "Описание");
    const image_url = pick(row, "Ссылка на фотографию", "Фото (путь)");
    const price = num(pick(row, "Цена в рублях", "Цена ₽"));
    const sort_order = num(pick(row, "Порядок отображения", "Порядок")) ?? 0;
    const dimensions = pick(row, "Размер или комплектация", "Размер");
    const catLower = category.toLowerCase();

    if (catLower.includes("сертификат") || id.startsWith("cert-")) {
      certificates.push({
        id,
        city_id: cityId,
        name: name || id,
        description: description || "",
        image_url: image_url || "/images/products/cert-individual.webp",
        price,
        format: dimensions || "Формат подтвердит администратор",
        is_active: true,
        sort_order,
      });
      continue;
    }

    // Only «Съёмка» block → services (not every svc-* id)
    if (catLower.includes("съём") || catLower.includes("съем")) {
      services.push({
        id,
        city_id: cityId,
        name: name || id,
        category: "shooting",
        description: description || "",
        image_url: image_url || "/images/products/svc-individual-a6.webp",
        price,
        is_active: true,
        sort_order,
      });
      continue;
    }

    products.push({
      id,
      city_id: cityId,
      name: name || id,
      category: productCategoryKey(category),
      description: description || "",
      image_url: image_url || "/images/products/card-frame-a6.webp",
      price,
      dimensions,
      is_active: true,
      sort_order,
    });
  }

  return { services, products, certificates };
}

export function mapAppsScriptCms(
  payload: AppsScriptCmsPayload,
  fallbackCities: City[],
) {
  const settingsRaw = payload.settings || {};
  const ekbFallback = fallbackCities.find((c) => c.city_id === "ekb")!;
  const tmFallback = fallbackCities.find((c) => c.city_id === "tyumen")!;

  const cities: City[] = [
    mapCity("ekb", payload.cities?.ekb?.branch, ekbFallback),
    mapCity("tyumen", payload.cities?.tyumen?.branch, tmFallback),
  ].filter((c) => c.is_active);

  const ekbPrice = mapPriceRows("ekb", payload.cities?.ekb?.price);
  const tmPrice = mapPriceRows("tyumen", payload.cities?.tyumen?.price);

  const services = [...ekbPrice.services, ...tmPrice.services];
  const products = [...ekbPrice.products, ...tmPrice.products];
  let certificates = [...ekbPrice.certificates, ...tmPrice.certificates];
  if (!certificates.length) certificates = mockCertificates.filter((c) => c.is_active);

  const heroFromGallery = (payload.gallery || []).find((row) =>
    truthy(pick(row, "Использовать на первом экране")),
  );
  const heroImage =
    (heroFromGallery &&
      pick(
        heroFromGallery,
        "Ссылка на увеличенную версию",
        "Ссылка на оригинальную фотографию",
      )) ||
    mockHomepage.hero_image;

  const homepage: HomepageContent = {
    hero_title: (pick(settingsRaw, "hero_title") || mockHomepage.hero_title).replace(
      / — /g,
      "\n",
    ),
    hero_subtitle: pick(settingsRaw, "hero_subtitle") || mockHomepage.hero_subtitle,
    hero_image: heroImage,
    hero_cta: mockHomepage.hero_cta,
    final_cta_title: mockHomepage.final_cta_title,
    final_cta_button: mockHomepage.final_cta_button,
  };

  const defaultCityRaw = pick(settingsRaw, "default_city").toLowerCase();
  const default_city = defaultCityRaw.includes("тюмен")
    ? ("tyumen" as const)
    : ("ekb" as const);

  return {
    cities,
    homepage,
    gallery: mapGallery(payload.gallery),
    services,
    products,
    certificates,
    processSteps: processSteps.filter((p) => p.is_active),
    faq: faq.filter((f) => f.is_active),
    reviewsConfig,
    settings: {
      ...mockSettings,
      outbound_shooting_enabled: truthy(pick(settingsRaw, "section_outbound")),
      default_city,
      admin_email: pick(settingsRaw, "admin_email") || mockSettings.admin_email,
      instagram_url:
        pick(settingsRaw, "social_instagram") || mockSettings.instagram_url,
      sheets_enabled: true,
    },
  };
}
