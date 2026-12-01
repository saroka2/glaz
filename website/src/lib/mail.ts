/**
 * Mail provider adapter.
 * Configure SMTP / Resend / etc via env. No secrets in frontend.
 */

export async function sendAdminNotification(payload: {
  applicationId: string;
  city: string;
  customer_name: string;
  phone: string;
  email: string;
}) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail || !process.env.MAIL_PROVIDER) {
    console.info("[mail:mock] admin notification", payload);
    return { ok: true, mode: "mock" as const };
  }

  // Fail closed until a real provider is wired — never report success without a send.
  throw new Error(
    "Mail provider not implemented. Unset MAIL_PROVIDER or wire Resend/Nodemailer/Unisender.",
  );
}
