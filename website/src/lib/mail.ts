import dns from "node:dns";
import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { CERTIFICATE_PRODUCT_LABELS } from "@/lib/certificates/validation";
import type { ApplicationPayload } from "@/lib/types";

// Some VPN stacks break IPv6 SMTP handshakes first.
try {
  dns.setDefaultResultOrder("ipv4first");
} catch {
  /* Node < 17 */
}

/**
 * Mailer: admin notification + optional customer confirmation.
 * Dev without MAIL_PROVIDER/ADMIN_EMAIL → console mock.
 * MAIL_PROVIDER=yandex → smtp.yandex.ru / smtp.yandex.com
 * MAIL_PROVIDER=gmail → smtp.gmail.com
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
  );
  if (application.email?.trim()) {
    rows.push(["Email", application.email.trim()]);
  }
  if (application.preferred_date) rows.push(["Дата", application.preferred_date]);
  if (application.preferred_time) rows.push(["Время", application.preferred_time]);
  if (application.participants_count != null) {
    rows.push(["Участники", String(application.participants_count)]);
  }
  if (application.venue) rows.push(["Площадка", application.venue]);
  if (application.event_type) rows.push(["Событие", application.event_type]);
  if (application.comment) rows.push(["Комментарий", application.comment]);
  if (application.certificate_product) {
    rows.push([
      "Сертификат",
      CERTIFICATE_PRODUCT_LABELS[application.certificate_product] ??
        application.certificate_product,
    ]);
  }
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

function smtpCredentials(provider: string) {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!user || !pass) {
    throw new Error(
      `MAIL_PROVIDER=${provider} requires SMTP_USER and SMTP_PASS (app password).`,
    );
  }
  return { user, pass };
}

/** Yandex SMTP — try IPv4 + 587 STARTTLS, then 465 SSL (VPN often breaks one of them). */
function yandexTransporters(user: string, pass: string): Transporter[] {
  const auth = { user, pass };
  const hosts = ["smtp.yandex.ru", "smtp.yandex.com"] as const;
  const variants: Transporter[] = [];

  for (const host of hosts) {
    const common = {
      host,
      auth,
      // Prefer IPv4 — some VPNs mishandle IPv6 SMTP.
      family: 4 as const,
      connectionTimeout: 15_000,
      greetingTimeout: 15_000,
      socketTimeout: 25_000,
      tls: { minVersion: "TLSv1.2" as const, servername: host },
    };
    variants.push(
      nodemailer.createTransport({
        ...common,
        port: 587,
        secure: false,
        requireTLS: true,
      }),
      nodemailer.createTransport({
        ...common,
        port: 465,
        secure: true,
      }),
    );
  }
  return variants;
}

function gmailTransporter(user: string, pass: string): Transporter {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 12_000,
  });
}

async function sendMailWithProvider(
  provider: string,
  options: Parameters<Transporter["sendMail"]>[0],
) {
  const { user, pass } = smtpCredentials(provider);

  if (provider === "yandex") {
    let lastError: unknown;
    for (const transporter of yandexTransporters(user, pass)) {
      try {
        await transporter.sendMail(options);
        return { ok: true as const, mode: "yandex" as const, from: user };
      } catch (error) {
        lastError = error;
        console.error("[mail] yandex SMTP attempt failed", error);
      }
    }
    throw lastError instanceof Error
      ? lastError
      : new Error("Yandex SMTP failed on ports 587 and 465");
  }

  if (provider === "gmail") {
    const transporter = gmailTransporter(user, pass);
    await transporter.sendMail(options);
    return { ok: true as const, mode: "gmail" as const, from: user };
  }

  throw new Error(
    `Mail provider "${provider}" is not implemented. Use yandex, gmail, or unset for mock.`,
  );
}

function customerCopy(application: AdminApplication) {
  const type =
    BOOKING_LABEL[application.booking_type] ?? application.booking_type;
  const city = CITY_LABEL[application.city] ?? application.city;
  const name = application.customer_name.trim() || "здравствуйте";

  const text = [
    `${name},`,
    "",
    "Мы получили вашу заявку в студию «Твой взгляд».",
    "",
    `Номер: ${application.application_id}`,
    `Тип: ${type}`,
    `Город: ${city}`,
    `Услуга: ${application.service}`,
    "",
    "Администратор свяжется с вами, чтобы уточнить детали и подтвердить запись.",
    "",
    "Если письмо пришло по ошибке — просто проигнорируйте его.",
    "",
    "— Твой взгляд",
  ].join("\n");

  const html = `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;font-size:14px;line-height:1.5;color:#111;max-width:560px">
<p>${escapeHtml(name)},</p>
<p>Мы получили вашу заявку в студию «Твой взгляд».</p>
<table style="margin:16px 0">
<tr><th align="left" style="padding:4px 12px 4px 0;color:#666">Номер</th><td>${escapeHtml(application.application_id)}</td></tr>
<tr><th align="left" style="padding:4px 12px 4px 0;color:#666">Тип</th><td>${escapeHtml(type)}</td></tr>
<tr><th align="left" style="padding:4px 12px 4px 0;color:#666">Город</th><td>${escapeHtml(city)}</td></tr>
<tr><th align="left" style="padding:4px 12px 4px 0;color:#666">Услуга</th><td>${escapeHtml(application.service)}</td></tr>
</table>
<p>Администратор свяжется с вами, чтобы уточнить детали и подтвердить запись.</p>
<p style="color:#666;font-size:13px">Если письмо пришло по ошибке — просто проигнорируйте его.</p>
<p>— Твой взгляд</p>
</body></html>`;

  return { text, html };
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

  const { user } = smtpCredentials(provider);
  const replyTo = payload.application.email?.trim();

  return sendMailWithProvider(provider, {
    from: `"Твой взгляд" <${user}>`,
    to: adminEmail,
    ...(replyTo ? { replyTo } : {}),
    subject: payload.subject,
    text: formatText(payload.application),
    html: formatHtml(payload.application),
  });
}

export async function sendCustomerConfirmation(application: AdminApplication) {
  const provider = process.env.MAIL_PROVIDER?.trim().toLowerCase();
  const to = application.email?.trim();

  if (!to) {
    console.info("[mail] skip customer confirmation — no email", {
      id: application.application_id,
    });
    return { ok: true, mode: "skipped" as const };
  }

  if (!provider) {
    console.info("[mail:mock] customer confirmation", {
      to,
      id: application.application_id,
    });
    return { ok: true, mode: "mock" as const };
  }

  const { user } = smtpCredentials(provider);
  const { text, html } = customerCopy(application);
  const type =
    BOOKING_LABEL[application.booking_type] ?? application.booking_type;

  return sendMailWithProvider(provider, {
    from: `"Твой взгляд" <${user}>`,
    to,
    subject: `Заявку получили · ${type} · ${application.application_id}`,
    text,
    html,
  });
}
