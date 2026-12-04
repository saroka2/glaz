import { NextResponse } from "next/server";
import { createBitrixLead } from "@/lib/bitrix";
import { appendApplication } from "@/lib/cms/sheets-adapter";
import { sendAdminNotification } from "@/lib/mail";
import type { ApplicationPayload, BookingType, CityId } from "@/lib/types";

const recent = new Map<string, number>();

const BOOKING_TYPES: BookingType[] = ["studio", "outbound"];
const CITIES: CityId[] = ["ekb", "tyumen"];

function validate(body: Partial<ApplicationPayload>) {
  if (!body.consent) return "Необходимо согласие на обработку персональных данных";
  if (!body.offer_accepted) return "Необходимо принять условия публичной оферты";
  if (!body.customer_name?.trim()) return "Укажите имя";
  if (!body.phone?.trim() || body.phone.replace(/\D/g, "").length < 10)
    return "Укажите корректный телефон";
  if (!body.email?.includes("@")) return "Укажите корректный email";
  if (!body.booking_type || !BOOKING_TYPES.includes(body.booking_type))
    return "Выберите тип заявки";
  if (!body.city || !CITIES.includes(body.city)) return "Некорректный город";

  if (body.booking_type === "outbound") {
    if (!body.venue?.trim()) return "Укажите город, площадку или адрес выезда";
    if (!body.event_type?.trim()) return "Укажите тип события";
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ApplicationPayload>;
    const error = validate(body);
    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }

    const fingerprint = `${body.phone}|${body.email}|${body.booking_type}`;
    const now = Date.now();
    const last = recent.get(fingerprint);
    if (last && now - last < 60_000) {
      return NextResponse.json(
        { error: "Заявка уже отправлена. Подождите минуту." },
        { status: 429 },
      );
    }

    const applicationId = `TV-${now.toString(36).toUpperCase()}`;
    const bookingLabel =
      body.booking_type === "outbound"
        ? "Выезд / мероприятие"
        : "Съёмка в студии";
    const service = body.service?.trim() || bookingLabel;
    const product = body.product?.trim() || "";

    const commentParts = [
      body.comment?.trim() || "",
      body.booking_type === "outbound" && body.venue
        ? `Площадка: ${body.venue.trim()}`
        : "",
      body.booking_type === "outbound" && body.event_type
        ? `Событие: ${body.event_type.trim()}`
        : "",
      body.booking_type === "outbound" && body.participants_count
        ? `Гостей: ${body.participants_count}`
        : "",
    ].filter(Boolean);

    const row = {
      application_id: applicationId,
      created_at: new Date().toISOString(),
      city: body.city!,
      booking_type: body.booking_type!,
      service,
      product,
      customer_name: body.customer_name!,
      phone: body.phone!,
      email: body.email!,
      preferred_date: body.preferred_date || "",
      preferred_time: body.preferred_time || "",
      participants_count: Number(body.participants_count) || "",
      venue: body.venue?.trim() || "",
      event_type: body.event_type?.trim() || "",
      comment: commentParts.join("\n"),
      status: "new",
      notification_status: "pending",
    };

    const application: ApplicationPayload & { application_id: string } = {
      application_id: applicationId,
      booking_type: body.booking_type!,
      city: body.city!,
      service,
      product: product || undefined,
      customer_name: body.customer_name!,
      phone: body.phone!,
      email: body.email!,
      preferred_date: body.preferred_date,
      preferred_time: body.preferred_time,
      participants_count: body.participants_count
        ? Number(body.participants_count)
        : undefined,
      venue: body.venue?.trim(),
      event_type: body.event_type?.trim(),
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
        "Заявка отправлена. Администратор свяжется с вами, чтобы уточнить детали и подтвердить запись.",
    });
  } catch (error) {
    console.error("[applications]", error);
    return NextResponse.json(
      { error: "Серверная ошибка. Попробуйте позже." },
      { status: 500 },
    );
  }
}
