import type {
  CertificateConfig,
  CertificateProduct,
  CertificateShootType,
} from "@/lib/types";

export const CERTIFICATE_SHOOT_LABELS: Record<CertificateShootType, string> = {
  individual: "индивидуальная съёмка",
  pair: "парная съёмка",
  family: "семейная съёмка",
  aura: "диагностика ауры",
};

export const CERTIFICATE_PRODUCT_LABELS: Record<CertificateProduct, string> = {
  iris: "Радужка",
  aura: "Аура",
};

export const RECIPIENT_NAME_MAX = 40;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Emoji have no glyphs in the certificate fonts, so they are dropped before printing. */
export function sanitizeCertificateText(value: string) {
  return value.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu, "");
}

export function isValidEmail(value: string) {
  return EMAIL_RE.test(value.trim());
}

export function amountError(
  amount: number | null,
  config: Pick<CertificateConfig, "minAmount" | "maxAmount" | "amountStep">,
): string | null {
  if (amount == null || !Number.isFinite(amount)) return "Укажите сумму";
  if (!Number.isInteger(amount)) return "Сумма должна быть целой";
  if (amount < config.minAmount) return `Минимум ${config.minAmount.toLocaleString("ru-RU")} ₽`;
  if (amount > config.maxAmount) return `Максимум ${config.maxAmount.toLocaleString("ru-RU")} ₽`;
  if (amount % config.amountStep !== 0) return `Сумма должна быть кратна ${config.amountStep} ₽`;
  return null;
}

/** YYYY-MM-DD in the visitor's local time zone. */
export function localDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * `minDate` is today for the browser; the server passes yesterday so a visitor
 * east of the server's time zone is not rejected around midnight.
 */
export function deliveryDateError(value: string, minDate: string): string | null {
  if (!DATE_RE.test(value) || Number.isNaN(Date.parse(value))) return "Укажите дату";
  if (value < minDate) return "Дата не может быть в прошлом";
  return null;
}
