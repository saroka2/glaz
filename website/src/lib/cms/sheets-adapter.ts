/**
 * CMS adapter — Google Apps Script web app (preferred) or mock/fallback.
 *
 * Env:
 * - GOOGLE_SHEETS_ENABLED=true
 * - GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec
 *
 * Sheets write (Заявки) requires service account; with Apps Script URL only
 * append is skipped so Bitrix/mail still work.
 */

import { promises as fs } from "fs";
import path from "path";
import type {
  CertificateItem,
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
  certificates,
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
import {
  mapAppsScriptCms,
  type AppsScriptCmsPayload,
} from "@/lib/cms/map-appscript-cms";

export type CmsSettings = Omit<typeof settings, "default_city"> & {
  default_city: CityId;
};

export type SheetsBundle = {
  cities: City[];
  homepage: HomepageContent;
  gallery: GalleryItem[];
  services: ServiceItem[];
  products: ProductItem[];
  certificates: CertificateItem[];
  processSteps: ProcessStep[];
  faq: FaqItem[];
  reviewsConfig: ReviewsConfig[];
  settings: CmsSettings;
};

const CACHE_PATH = path.join(process.cwd(), "cache", "cms-fallback.json");

const mockBundle = (): SheetsBundle => ({
  cities: cities.filter((c) => c.is_active),
  homepage,
  gallery: gallery.filter((g) => g.is_active),
  services: services.filter((s) => s.is_active),
  products: products.filter((p) => p.is_active),
  certificates: certificates.filter((c) => c.is_active),
  processSteps: processSteps.filter((p) => p.is_active),
  faq: faq.filter((f) => f.is_active),
  reviewsConfig,
  settings,
});

async function readFallback(): Promise<SheetsBundle | null> {
  try {
    const raw = await fs.readFile(CACHE_PATH, "utf8");
    return JSON.parse(raw) as SheetsBundle;
  } catch {
    return null;
  }
}

async function writeFallback(data: SheetsBundle) {
  try {
    await fs.mkdir(path.dirname(CACHE_PATH), { recursive: true });
    await fs.writeFile(CACHE_PATH, JSON.stringify(data), "utf8");
  } catch (error) {
    console.error("[cms] failed to write fallback cache", error);
  }
}

function appsScriptUrl() {
  return (process.env.GOOGLE_APPS_SCRIPT_URL || "").trim();
}

async function fetchFromAppsScript(): Promise<SheetsBundle> {
  const url = appsScriptUrl();
  if (!url) throw new Error("GOOGLE_APPS_SCRIPT_URL is not set");

  const res = await fetch(url, {
    method: "GET",
    redirect: "follow",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Apps Script CMS HTTP ${res.status}`);
  }

  const text = await res.text();
  let payload: AppsScriptCmsPayload;
  try {
    payload = JSON.parse(text) as AppsScriptCmsPayload;
  } catch {
    throw new Error(
      "Apps Script returned non-JSON (check deployment: Execute as Me, Anyone)",
    );
  }

  if (!payload.settings && !payload.cities) {
    throw new Error("Apps Script JSON missing settings/cities");
  }

  const data = mapAppsScriptCms(payload, cities);
  await writeFallback(data);
  return data;
}

export async function fetchAllFromSheets(): Promise<SheetsBundle> {
  if (appsScriptUrl()) {
    return fetchFromAppsScript();
  }

  if (!process.env.GOOGLE_SHEETS_ID || !process.env.GOOGLE_PRIVATE_KEY) {
    throw new Error("Google Sheets credentials are not configured");
  }

  // Service-account path not wired yet — use mock shape for contract stability.
  const data = mockBundle();
  await writeFallback(data);
  return data;
}

/**
 * Default: local mock only (site is autonomous).
 * Opt-in live Sheets: CMS_MODE=sheets AND GOOGLE_SHEETS_ENABLED=true.
 */
export async function getContentWithFallback(): Promise<SheetsBundle> {
  const sheetsOn =
    process.env.CMS_MODE === "sheets" &&
    process.env.GOOGLE_SHEETS_ENABLED === "true";

  if (!sheetsOn) {
    return mockBundle();
  }

  try {
    return await fetchAllFromSheets();
  } catch (error) {
    console.error("[cms] Sheets unavailable, using fallback", error);
    const cached = await readFallback();
    return cached ?? mockBundle();
  }
}

export async function appendApplication(row: Record<string, string | number>) {
  if (process.env.GOOGLE_SHEETS_ENABLED !== "true") {
    console.info("[applications:mock]", row);
    return { ok: true, mode: "mock" as const };
  }

  // Read-only Apps Script bridge — заявки идут в Bitrix; строка в Sheets пока вручную/позже.
  if (appsScriptUrl() && !process.env.GOOGLE_PRIVATE_KEY) {
    console.info("[applications:appscript-readonly]", row);
    return { ok: true, mode: "appscript-readonly" as const };
  }

  throw new Error(
    "Sheets append not implemented. Disable GOOGLE_SHEETS_ENABLED or wire googleapis append to «Заявки».",
  );
}
