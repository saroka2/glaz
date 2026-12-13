import type { AdminApplication } from "@/lib/mail";

const CITY_LABEL: Record<string, string> = {
  ekb: "Екатеринбург",
  tyumen: "Тюмень",
};

const BOOKING_LABEL: Record<string, string> = {
  studio: "Съёмка в студии",
  outbound: "Выезд / мероприятие",
  certificate: "Подарочный сертификат",
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function line(label: string, value: string | undefined | null) {
  const v = value?.trim();
  if (!v) return null;
  return `<b>${escapeHtml(label)}:</b> ${escapeHtml(v)}`;
}

export function formatAdminTelegramHtml(application: AdminApplication): string {
  const type =
    BOOKING_LABEL[application.booking_type] ?? application.booking_type;
  const city = CITY_LABEL[application.city] ?? application.city;

  const rows = [
    `<b>Новая заявка</b> · ${escapeHtml(application.application_id)}`,
    "",
    line("Тип", type),
    line("Город", city),
    line("Услуга", application.service),
    line("Продукт", application.product),
    line("Имя", application.customer_name),
    line("Телефон", application.phone),
    line("Email", application.email),
    line("Дата", application.preferred_date),
    line("Время", application.preferred_time),
    line(
      "Участники",
      application.participants_count != null
        ? String(application.participants_count)
        : undefined,
    ),
    line("Площадка", application.venue),
    line("Событие", application.event_type),
    line("Комментарий", application.comment),
    line("Код сертификата", application.certificate_code),
    line(
      "Номинал",
      application.certificate_amount != null
        ? `${application.certificate_amount} ₽`
        : undefined,
    ),
    line("Получатель", application.recipient_name),
    line("Email получателя", application.recipient_email),
    line("Дата отправки", application.delivery_date),
    line("Поздравление", application.certificate_message),
    line("Картинка", application.certificate_url),
  ].filter(Boolean);

  return rows.join("\n");
}

/**
 * Primary admin channel — HTTPS Telegram Bot API (works with/without VPN).
 * Skip (mock) when TELEGRAM_BOT_TOKEN / TELEGRAM_ADMIN_CHAT_ID unset.
 */
export async function sendAdminTelegram(application: AdminApplication) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();

  if (!token || !chatId) {
    console.info("[telegram:mock] admin notification", {
      id: application.application_id,
      type: application.booking_type,
    });
    return { ok: true as const, mode: "mock" as const };
  }

  const text = formatAdminTelegramHtml(application);
  const url = `https://api.telegram.org/bot${token}/sendMessage`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });

  const data = (await res.json()) as {
    ok?: boolean;
    description?: string;
  };

  if (!res.ok || !data.ok) {
    throw new Error(
      data.description || `Telegram sendMessage failed (${res.status})`,
    );
  }

  console.info("[telegram] admin notification sent", {
    id: application.application_id,
    chat_id: chatId,
  });
  return { ok: true as const, mode: "telegram" as const };
}

export function isTelegramConfigured() {
  return Boolean(
    process.env.TELEGRAM_BOT_TOKEN?.trim() &&
      process.env.TELEGRAM_ADMIN_CHAT_ID?.trim(),
  );
}
