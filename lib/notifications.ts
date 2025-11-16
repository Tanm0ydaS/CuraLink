// lib/notifications.ts
import sgMail from "@sendgrid/mail";
import Twilio from "twilio";

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
const SENDGRID_FROM = process.env.SENDGRID_FROM || "no-reply@curalink.example";
const TWILIO_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_FROM = process.env.TWILIO_PHONE_NUMBER;

const SEND_EMAIL = (process.env.NOTIFY_VIA_EMAIL ?? "true") === "true";
const SEND_SMS = (process.env.NOTIFY_VIA_SMS ?? "false") === "true";

if (SEND_EMAIL && SENDGRID_API_KEY) sgMail.setApiKey(SENDGRID_API_KEY);

const twClient = TWILIO_SID && TWILIO_TOKEN ? Twilio(TWILIO_SID, TWILIO_TOKEN) : null;

export async function sendNotificationEmail(to: string, subject: string, text: string, html?: string) {
  if (!SEND_EMAIL) return { ok: false, reason: "email disabled" };
  if (!SENDGRID_API_KEY) {
    console.warn("SendGrid API key missing");
    return { ok: false, reason: "no_sendgrid_key" };
  }

  const msg = {
    to,
    from: SENDGRID_FROM,
    subject,
    text,
    html,
  };

  try {
    await sgMail.send(msg);
    return { ok: true };
  } catch (err: any) {
    console.error("sendNotificationEmail error:", err);
    return { ok: false, error: err?.message || String(err) };
  }
}

export async function sendNotificationSms(toPhone: string, body: string) {
  if (!SEND_SMS) return { ok: false, reason: "sms disabled" };
  if (!twClient) {
    console.warn("Twilio not configured");
    return { ok: false, reason: "no_twilio" };
  }

  try {
    const msg = await twClient.messages.create({
      from: TWILIO_FROM!,
      to: toPhone,
      body,
    });
    return { ok: true, sid: msg.sid };
  } catch (err: any) {
    console.error("sendNotificationSms error:", err);
    return { ok: false, error: err?.message || String(err) };
  }
}
