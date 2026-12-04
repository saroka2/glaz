import { getContentWithFallback } from "@/lib/cms/sheets-adapter";

/**
 * Content layer. Default = local mock (CMS_MODE unset / local).
 * Live Sheets only when CMS_MODE=sheets + GOOGLE_SHEETS_ENABLED=true.
 */
export async function getSiteContent() {
  return getContentWithFallback();
}
