import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import {
  sendAdminNotification,
  sendCustomerConfirmation,
  type AdminApplication,
} from "@/lib/mail";
import { getCertificateConfig } from "@/lib/cms";
import { formatNominal } from "@/lib/certificates/layout";
import { renderCertificateImage, saveCertificate } from "@/lib/certificates/render";
import {
  amountError,
  CERTIFICATE_PRODUCT_LABELS,
  CERTIFICATE_SHOOT_LABELS,
  deliveryDateError,
  isValidEmail,
  localDateString,
  RECIPIENT_NAME_MAX,
  sanitizeCertificateText,
} from "@/lib/certificates/validation";
import type { ApplicationPayload, BookingType, CertificateShootType, CityId } from "@/lib/types";

const recent = new Map<string, number>();

const BOOKING_TYPES: BookingType[] = ["studio", "outbound", "certificate"];
const CITIES: CityId[] = ["ekb", "tyumen"];
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function certificateCode() {
  return Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("");
}

function shootProduct(shoot: CertificateShootType) {
  return shoot === "aura" ? "aura" : "iris";
}

function validateCertificate(body: Partial<ApplicationPayload>) {
  const config = getCertificateConfig();
  const design = config.designs.find((d) => d.id === body.certificate_design_id);
  if (!design?.is_active) return "Выберите дизайн сертификата";
  if (!body.certificate_shoot_type || !(body.certificate_shoot_type in CERTIFICATE_SHOOT_LABELS))
    return "Выберите тип съёмки";
  const shoot = body.certificate_shoot_type;
  const expectedProduct = shootProduct(shoot);
  if (design.product !== expectedProduct) return "Дизайн не подходит к выбранной услуге";
  const shootOption = config.shootTypes.find((s) => s.id === shoot);
  if (!shootOption || shootOption.product !== expectedProduct) return "Выберите тип съёмки";
  if (
    body.certificate_product &&
    body.certificate_product !== design.product &&
    body.certificate_product !== expectedProduct
  ) {
    return "Некорректный тип сертификата";
  }
  const amount = typeof body.certificate_amount === "number" ? body.certificate_amount : null;
  const amountProblem = amountError(amount, config);
  if (amountProblem) return amountProblem;
  if ((body.certificate_message ?? "").length > config.messageMaxLength)
    return `Поздравление — не больше ${config.messageMaxLength} символов`;
  if ((body.recipient_name ?? "").length > RECIPIENT_NAME_MAX) return "Имя получателя слишком длинное";
  if (body.recipient_email) {
    if (!isValidEmail(body.recipient_email)) return "Укажите корректный email получателя";
    const yesterday = localDateString(new Date(Date.now() - 86_400_000));
    const dateProblem = deliveryDateError(body.delivery_date ?? "", yesterday);
    if (dateProblem) return `Дата отправки: ${dateProblem.toLowerCase()}`;
  }
  return null;
}

function validate(body: Partial<ApplicationPayload>) {
  if (!body.consent) return "Необходимо согласие на обработку персональных данных";
  if (!body.offer_accepted) return "Необходимо принять условия публичной оферты";
  if (!body.customer_name?.trim()) return "Укажите имя";
  const phoneDigits = body.phone?.replace(/\D/g, "") ?? "";
  if (!body.phone?.trim() || phoneDigits.length !== 11 || !phoneDigits.startsWith("7"))
    return "Укажите корректный телефон в формате +7…";
  const email = body.email?.trim();
  if (email && !isValidEmail(email))
    return "Укажите корректный email или оставьте поле пустым";
  if (!body.booking_type || !BOOKING_TYPES.includes(body.booking_type))
    return "Выберите тип заявки";
  if (!body.city || !CITIES.includes(body.city)) return "Некорректный город";

  if (body.booking_type === "outbound") {
    if (!body.venue?.trim()) return "Укажите город, площадку или адрес выезда";
    if (!body.event_type?.trim()) return "Укажите тип события";
  }

  if (body.booking_type === "certificate") return validateCertificate(body);

  return null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ApplicationPayload>;
    const error = validate(body);
    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }

    const isCertificate = body.booking_type === "certificate";
    const emailKey = body.email?.trim() || "";
    const fingerprint = isCertificate
      ? `${body.phone}|${emailKey}|certificate|${body.certificate_amount}|${body.certificate_design_id}|${body.recipient_name ?? ""}`
      : `${body.phone}|${emailKey}|${body.booking_type}`;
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

    let service = body.service?.trim() || bookingLabel;
    let product = body.product?.trim() || "";
    let certificate: Partial<ApplicationPayload> & {
      certificate_code?: string;
      certificate_url?: string;
    } = {};

    if (isCertificate) {
      const config = getCertificateConfig();
      const design = config.designs.find((d) => d.id === body.certificate_design_id)!;
      const shootType = body.certificate_shoot_type as CertificateShootType;
      const amount = body.certificate_amount!;
      const message = sanitizeCertificateText(body.certificate_message ?? "").trim();
      const recipientName = sanitizeCertificateText(body.recipient_name ?? "").trim();
      const code = certificateCode();

      const image = await renderCertificateImage(design, {
        amount,
        message,
        recipientName,
        code,
      });
      await saveCertificate(applicationId, image);

      const certProduct = design.product;
      service = `Подарочный сертификат · ${CERTIFICATE_PRODUCT_LABELS[certProduct]} · ${CERTIFICATE_SHOOT_LABELS[shootType]} · ${formatNominal(amount)} ₽`;
      product = `Дизайн «${design.name}»`;
      const siteUrl = process.env.SITE_URL?.replace(/\/$/, "") || new URL(request.url).origin;
      certificate = {
        certificate_design_id: design.id,
        certificate_shoot_type: shootType,
        certificate_product: certProduct,
        certificate_amount: amount,
        certificate_message: message || undefined,
        recipient_name: recipientName || undefined,
        recipient_email: body.recipient_email?.trim() || undefined,
        delivery_date: body.recipient_email ? body.delivery_date : undefined,
        certificate_code: code,
        certificate_url: `${siteUrl}/api/certificates/${applicationId}`,
      };
    }

    const application: AdminApplication = {
      application_id: applicationId,
      booking_type: body.booking_type!,
      city: body.city!,
      service,
      product: product || undefined,
      customer_name: body.customer_name!,
      phone: body.phone!,
      email: body.email?.trim() || undefined,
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
      ...certificate,
    };

    // Only Yandex (or configured SMTP) email — Telegram intentionally unused.
    try {
      await sendAdminNotification({
        subject: isCertificate
          ? `Сертификат · ${formatNominal(application.certificate_amount!)} ₽ · ${applicationId}`
          : `Заявка · ${service} · ${applicationId}`,
        application,
      });
    } catch (mailError) {
      console.error("[applications] admin mail failed", mailError);
      console.info("[applications] undelivered application", {
        id: application.application_id,
        type: application.booking_type,
        city: application.city,
        service: application.service,
        name: application.customer_name,
        phone: application.phone,
        email: application.email,
      });
      return NextResponse.json(
        {
          error:
            "Не удалось отправить заявку на почту студии. Попробуйте позже или напишите в мессенджер.",
        },
        { status: 502 },
      );
    }

    try {
      await sendCustomerConfirmation(application);
    } catch (customerError) {
      console.error("[applications] customer mail failed", customerError);
    }

    recent.set(fingerprint, now);

    if (isCertificate) {
      return NextResponse.json({
        ok: true,
        application_id: applicationId,
        certificate_code: application.certificate_code,
        certificate_url: `/api/certificates/${applicationId}`,
        message:
          "Сертификат оформлен. Администратор свяжется с вами, чтобы подтвердить оплату и отправить сертификат.",
      });
    }

    return NextResponse.json({
      ok: true,
      application_id: applicationId,
      message:
        "Заявка отправлена на почту студии. Администратор свяжется с вами, чтобы уточнить детали.",
    });
  } catch (error) {
    console.error("[applications]", error);
    return NextResponse.json(
      { error: "Серверная ошибка. Попробуйте позже." },
      { status: 500 },
    );
  }
}
