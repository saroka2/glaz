import nodemailer from "nodemailer";
import type { ApplicationPayload } from "@/lib/types";

/**
 * Admin notification mailer.
 * Dev without MAIL_PROVIDER/ADMIN_EMAIL → console mock.
 * MAIL_PROVIDER=gmail → SMTP via smtp.gmail.com (App Password).
 */

export type AdminApplication = ApplicationPayload & {
  application_id: string;
  certificate_code?: string;
  /** Gift certificate image for the admin to forward after payment */
  certificate_url?: string;
};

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
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function linesFor(application: AdminApplication): Array<[string, string]> {
  const rows: Array<[string, string]> = [
    ["Номер", application.application_id],
    ["Тип", BOOKING_LABEL[application.booking_type] ?? application.booking_type],
    ["Город", CITY_LABEL[application.city] ?? application.city],
    ["Услуга", application.service],
  ];
  if (application.product) rows.push(["Продукт", application.product]);
  rows.push(
    ["Имя", application.customer_name],
    ["Телефон", application.phone],
    ["Email", application.email],
  );
  if (application.preferred_date) rows.push(["Дата", application.preferred_date]);
  if (application.preferred_time) rows.push(["Время", application.preferred_time]);
  if (application.participants_count != null) {
    rows.push(["Участники", String(application.participants_count)]);
  }
  if (application.venue) rows.push(["Площадка", application.venue]);
  if (application.event_type) rows.push(["Событие", application.event_type]);
  if (application.comment) rows.push(["Комментарий", application.comment]);
  if (application.certificate_code) rows.push(["Код сертификата", application.certificate_code]);
  if (application.certificate_amount != null) {
    rows.push(["Номинал", `${application.certificate_amount} ₽`]);
  }
  if (application.recipient_name) rows.push(["Получатель", application.recipient_name]);
  if (application.recipient_email) rows.push(["Email получателя", application.recipient_email]);
  if (application.delivery_date) rows.push(["Дата отправки", application.delivery_date]);
  if (application.certificate_message) {
    rows.push(["Поздравление", application.certificate_message]);
  }
  if (application.certificate_url) rows.push(["Картинка", application.certificate_url]);
  return rows;
}

function formatText(application: AdminApplication) {
  return linesFor(application)
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
}

function formatHtml(application: AdminApplication) {
  const rows = linesFor(application)
    .map(([label, value]) => {
      const safe = escapeHtml(value);
      const cell =
        label === "Картинка"
          ? `<a href="${safe}">${safe}</a>`
          : safe.replace(/\n/g, "<br>");
      return `<tr><th align="left" style="padding:4px 12px 4px 0;vertical-align:top;color:#666">${escapeHtml(label)}</th><td style="padding:4px 0">${cell}</td></tr>`;
    })
    .join("");
  return `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;font-size:14px;line-height:1.45;color:#111"><table>${rows}</table></body></html>`;
}

async function sendViaGmail(payload: {
  subject: string;
  application: AdminApplication;
  adminEmail: string;
}) {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!user || !pass) {
    throw new Error(
      "MAIL_PROVIDER=gmail requires SMTP_USER and SMTP_PASS (Gmail App Password).",
    );
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"Точка взгляда" <${user}>`,
    to: payload.adminEmail,
    replyTo: payload.application.email,
    subject: payload.subject,
    text: formatText(payload.application),
    html: formatHtml(payload.application),
  });

  return { ok: true as const, mode: "gmail" as const };
}

export async function sendAdminNotification(payload: {
  subject: string;
  application: AdminApplication;
}) {
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const provider = process.env.MAIL_PROVIDER?.trim().toLowerCase();

  if (!adminEmail || !provider) {
    console.info("[mail:mock] admin notification", payload);
    return { ok: true, mode: "mock" as const };
  }

  if (provider === "gmail") {
    return sendViaGmail({ ...payload, adminEmail });
  }

  throw new Error(
    `Mail provider "${provider}" is not implemented. Use MAIL_PROVIDER=gmail or unset it for mock.`,
  );
}
