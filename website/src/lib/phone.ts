/**
 * RU mobile mask: +7 000 000 00 00
 * Digits stored as 7XXXXXXXXXX (11 chars).
 */

export function phoneDigits(input: string): string {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("8")) d = `7${d.slice(1)}`;
  if (!d.startsWith("7")) d = `7${d}`;
  return d.slice(0, 11);
}

/** Display value while typing. Empty / only country → `+7 `. */
export function formatRuPhoneMask(input: string): string {
  const d = phoneDigits(input);
  const rest = d.slice(1);
  let out = "+7";
  if (rest.length === 0) return `${out} `;
  out += ` ${rest.slice(0, 3)}`;
  if (rest.length > 3) out += ` ${rest.slice(3, 6)}`;
  if (rest.length > 6) out += ` ${rest.slice(6, 8)}`;
  if (rest.length > 8) out += ` ${rest.slice(8, 10)}`;
  return out;
}

/** E.164 `+7XXXXXXXXXX` or null if incomplete/invalid. */
export function normalizePhoneE164(input: string): string | null {
  const d = phoneDigits(input);
  if (d.length !== 11 || !d.startsWith("7")) return null;
  return `+${d}`;
}

export function isValidRuMobile(input: string): boolean {
  return normalizePhoneE164(input) !== null;
}

export const PHONE_PLACEHOLDER = "+7 000 000 00 00";
