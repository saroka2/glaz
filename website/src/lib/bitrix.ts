import type { ApplicationPayload } from "@/lib/types";

type BitrixOk = { ok: true; leadId: number; mode: "bitrix" };
type BitrixSkip = { ok: true; mode: "skip" };
type BitrixResult = BitrixOk | BitrixSkip;

function webhookBase(): string | null {
  const raw = process.env.BITRIX_WEBHOOK_URL?.trim();
  if (!raw) return null;
  // Accept full method URL (.../profile.json) or trailing slash base
  return raw
    .replace(/\/profile\.json\/?$/i, "/")
    .replace(/\/$/, "")
    .replace(/\/[a-z0-9._-]+\.json$/i, "");
}

async function bitrixCall<T>(
  method: string,
  body?: Record<string, unknown>,
): Promise<T> {
  const base = webhookBase();
  if (!base) {
    throw new Error("BITRIX_WEBHOOK_URL is not set");
  }

  const url = `${base}/${method}.json`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const data = (await res.json()) as {
    result?: T;
    error?: string;
    error_description?: string;
  };

  if (!res.ok || data.error) {
    throw new Error(
      data.error_description ||
        data.error ||
        `Bitrix ${method} failed (${res.status})`,
    );
  }

  return data.result as T;
}

const cityLabel: Record<string, string> = {
  ekb: "Екатеринбург",
  tyumen: "Тюмень",
};

/**
 * Creates a CRM lead from a booking application.
 * Requires webhook scope: crm (crm.lead.add).
 */
export async function createBitrixLead(
  payload: ApplicationPayload & { application_id: string },
): Promise<BitrixResult> {
  if (process.env.BITRIX_ENABLED !== "true") {
    return { ok: true, mode: "skip" };
  }
  if (!webhookBase()) {
    console.warn("[bitrix] BITRIX_WEBHOOK_URL missing — skip");
    return { ok: true, mode: "skip" };
  }

  const cartLines = payload.cart_items ?? [];
  const cartText = cartLines
    .map((i) => `${i.kind === "service" ? "съёмка" : "продукт"}: ${i.name}×${i.qty}`)
    .join("\n");

  const city = cityLabel[payload.city] || payload.city;
  const comments = [
    `Заявка: ${payload.application_id}`,
    `Город: ${city}`,
    `Услуга: ${payload.service}`,
    payload.product ? `Дополнительно: ${payload.product}` : "",
    `Дата: ${payload.preferred_date}`,
    `Время: ${payload.preferred_time}`,
    `Участников: ${payload.participants_count}`,
    payload.comment ? `Комментарий: ${payload.comment}` : "",
    cartText ? `Корзина:\n${cartText}` : "",
    payload.consent_version ? `Согласие ПДн: ${payload.consent_version}` : "",
    payload.offer_version ? `Оферта: ${payload.offer_version}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const nameParts = payload.customer_name.trim().split(/\s+/);
  const firstName = nameParts[0] || payload.customer_name;
  const lastName = nameParts.slice(1).join(" ") || undefined;

  const leadId = await bitrixCall<number>("crm.lead.add", {
    fields: {
      TITLE: `Запись · ${city} · ${payload.service}`,
      NAME: firstName,
      LAST_NAME: lastName,
      PHONE: [{ VALUE: payload.phone, VALUE_TYPE: "WORK" }],
      EMAIL: [{ VALUE: payload.email, VALUE_TYPE: "WORK" }],
      COMMENTS: comments,
      SOURCE_ID: "WEB",
      SOURCE_DESCRIPTION: "Сайт Точка взгляда",
      OPENED: "Y",
    },
  });

  return { ok: true, leadId, mode: "bitrix" };
}
