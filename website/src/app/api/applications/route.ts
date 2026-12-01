import { NextResponse } from "next/server";
import { createBitrixLead } from "@/lib/bitrix";
import { appendApplication } from "@/lib/cms/sheets-adapter";
import { sendAdminNotification } from "@/lib/mail";
import type { ApplicationPayload } from "@/lib/types";

const recent = new Map<string, number>();

function validate(body: Partial<ApplicationPayload>) {
  if (!body.consent) return "Необходимо согласие на обработку персональных данных";
  if (!body.offer_accepted) return "Необходимо принять условия публичной оферты";
  if (!body.customer_name?.trim()) return "Укажите имя";
  if (!body.phone?.trim() || body.phone.replace(/\D/g, "").length < 10)
    return "Укажите корректный телефон";
  if (!body.email?.includes("@")) return "Укажите корректный email";
  const hasCart = Array.isArray(body.cart_items) && body.cart_items.length > 0;
  if (!body.service?.trim() && !hasCart) return "Выберите услугу или добавьте позиции в корзину";
  if (!body.preferred_date) return "Укажите желаемую дату";
  if (!body.preferred_time) return "Укажите предпочтительное время";
  if (!body.city || !["ekb", "tyumen"].includes(body.city))
    return "Некорректный город";
  const count = Number(body.participants_count);
  if (!count || count < 1 || count > 12) return "Некорректное число участников";
  return null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ApplicationPayload>;
    const error = validate(body);
    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }

    const fingerprint = `${body.phone}|${body.email}|${body.preferred_date}`;
    const now = Date.now();
    const last = recent.get(fingerprint);
    if (last && now - last < 60_000) {
      return NextResponse.json(
        { error: "Заявка уже отправлена. Подождите минуту." },
        { status: 429 },
      );
    }

    const applicationId = `TV-${now.toString(36).toUpperCase()}`;
    const cartLines = Array.isArray(body.cart_items) ? body.cart_items : [];
    const cartText = cartLines
      .map((i) => `${i.kind === "service" ? "съёмка" : "продукт"}: ${i.name}×${i.qty}`)
      .join(" | ");
    const service =
      body.service?.trim() ||
      cartLines.find((i) => i.kind === "service")?.name ||
      "Заявка из корзины";
    const product = body.product?.trim() || cartText;

    const row = {
      application_id: applicationId,
      created_at: new Date().toISOString(),
      city: body.city!,
      service,
      product,
      customer_name: body.customer_name!,
      phone: body.phone!,
      email: body.email!,
      preferred_date: body.preferred_date!,
      preferred_time: body.preferred_time!,
      participants_count: Number(body.participants_count),
      comment: [body.comment || "", cartText ? `Корзина: ${cartText}` : ""]
        .filter(Boolean)
        .join("\n"),
      status: "new",
      notification_status: "pending",
    };

    const application: ApplicationPayload & { application_id: string } = {
      application_id: applicationId,
      city: body.city!,
      service,
      product,
      cart_items: cartLines,
      customer_name: body.customer_name!,
      phone: body.phone!,
      email: body.email!,
      preferred_date: body.preferred_date!,
      preferred_time: body.preferred_time!,
      participants_count: Number(body.participants_count),
      comment: body.comment,
      consent: true,
      offer_accepted: true,
      consent_version: body.consent_version,
      offer_version: body.offer_version,
    };

    try {
      await appendApplication(row);
      await sendAdminNotification({
        applicationId,
        city: body.city!,
        customer_name: body.customer_name!,
        phone: body.phone!,
        email: body.email!,
      });
      const bitrix = await createBitrixLead(application);
      if (bitrix.mode === "bitrix") {
        console.info("[bitrix] lead created", bitrix.leadId);
      }
      recent.set(fingerprint, now);
    } catch (error) {
      recent.delete(fingerprint);
      throw error;
    }

    return NextResponse.json({
      ok: true,
      application_id: applicationId,
      message:
        "Заявка отправлена! Администратор свяжется с вами для уточнения деталей и подтверждения записи",
    });
  } catch (error) {
    console.error("[applications]", error);
    return NextResponse.json(
      { error: "Серверная ошибка. Попробуйте позже." },
      { status: 500 },
    );
  }
}
