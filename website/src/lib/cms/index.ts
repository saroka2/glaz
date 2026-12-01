import { getContentWithFallback } from "@/lib/cms/sheets-adapter";

/**
 * Content layer. Prefer Sheets when enabled; otherwise mock + local assets.
 * On Sheets failure → last successful cache (see sheets-adapter).
 */
export async function getSiteContent() {
  return getContentWithFallback();
}
