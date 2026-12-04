/**
 * Реквизиты оператора для юридических документов.
 * Поля в квадратных скобках — заполнить реальными данными заказчика.
 */
export const legalOperator = {
  brand: "Твой взгляд",
  /** TODO заказчик: указать ФИО ИП полностью (сейчас только форма) */
  fullName: "Индивидуальный предприниматель",
  inn: "745600258679",
  ogrn: "319745600178746",
  legalAddress: "г. Екатеринбург, ул. Учителей, д. 33.1",
  /** Контакт для субъектов ПДн и отзывов согласий */
  pdnEmail: "vzglyadtvoi@yandex.ru",
  phone: "+7 996 321-30-35",
  cities: "Екатеринбург, Тюмень",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://tochka-vzglyada.ru",
  /** Дата редакции документов */
  effectiveDate: "30 ноября 2026 г.",
  /** Версия текста согласия — фиксировать при отправке заявки */
  consentVersion: "1.0-2026-11-30",
  offerVersion: "1.0-2026-11-30",
} as const;

export const legalLinks = [
  { href: "/privacy", label: "Политика обработки ПДн" },
  { href: "/consent", label: "Согласие на обработку ПДн" },
  { href: "/offer", label: "Публичная оферта" },
  { href: "/terms", label: "Пользовательское соглашение" },
] as const;
