import fs from "fs";
import path from "path";
import { Resend } from "resend";
import { getSiteUrl } from "@/lib/env";
export const EMAIL_LOGO_CID = "kyzen-logo";
export const COMPANY_EMAIL =
  process.env.COMPANY_EMAIL || "info@kyzenairportservice.com";

export const FROM_EMAIL =
  process.env.FROM_EMAIL ||
  "Kyzen Airport Service <noreply@kyzenairportservice.com>";

export const QUOTE_FROM_EMAIL =
  process.env.QUOTE_FROM_EMAIL ||
  "Kyzen Airport Service <info@kyzenairportservice.com>";

export const SITE_URL = getSiteUrl();
type ResendSendResult = Awaited<ReturnType<Resend["emails"]["send"]>>;

export function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("Email service is not configured.");
  }
  return new Resend(apiKey);
}

function getInlineLogoAttachment() {
  const logoPath = path.join(process.cwd(), "public", "kyzen-email-logo.png");
  if (!fs.existsSync(logoPath)) return null;

  return {
    filename: "kyzen-email-logo.png",
    content: fs.readFileSync(logoPath).toString("base64"),
    contentId: EMAIL_LOGO_CID,
  };
}

export async function sendEmail(
  resend: Resend,
  payload: Parameters<Resend["emails"]["send"]>[0],
  label: string
) {
  const attachments = [...(payload.attachments ?? [])];
  const html = payload.html ?? "";

  if (html.includes(`cid:${EMAIL_LOGO_CID}`)) {
    const logoAttachment = getInlineLogoAttachment();
    if (logoAttachment) {
      attachments.push(logoAttachment);
    }
  }

  const result: ResendSendResult = await resend.emails.send({
    ...payload,
    attachments: attachments.length > 0 ? attachments : undefined,
  });
  if (result.error) {
    console.error(`[RESEND] ${label} failed:`, result.error.message);
    throw new Error(result.error.message);
  }

  return result;
}
