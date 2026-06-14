import type { QuoteFormData } from "@/types";
import { EMAIL_LOGO_CID } from "@/lib/resend";

// ── Shared brand styles ──────────────────────────────────────────────────────
const BRAND_COLORS = {
  obsidian: "#080808",
  navy: "#0d1b2a",
  gold: "#c9a96e",
  goldLight: "#d4b882",
  silver: "#a8b2c1",
  cream: "#fafafa",
  navyCard: "#0f2035",
};

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const baseEmailWrapper = (content: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Kyzen Airport Service</title>
</head>
<body style="margin:0;padding:0;background-color:${BRAND_COLORS.obsidian};font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${BRAND_COLORS.obsidian};padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;">
          <!-- Header -->
          <tr>
            <td style="background-color:${BRAND_COLORS.obsidian};padding:28px 32px;border-top:3px solid ${BRAND_COLORS.gold};text-align:center;">
              <img src="cid:${EMAIL_LOGO_CID}" alt="Kyzen Airport Service" width="400" style="display:block;margin:0 auto;max-width:400px;width:100%;height:auto;border:0;outline:none;" />
            </td>
          </tr>
          <!-- Content -->
          ${content}
          <!-- Footer -->
          <tr>
            <td style="background-color:${BRAND_COLORS.navy};padding:24px 40px;border-top:1px solid rgba(201,169,110,0.15);text-align:center;">
              <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:11px;color:${BRAND_COLORS.silver};letter-spacing:1px;">
                © ${new Date().getFullYear()} Kyzen Airport Service. All rights reserved.
              </p>
              <p style="margin:0;font-family:Arial,sans-serif;font-size:11px;color:rgba(168,178,193,0.6);">
                New Jersey &amp; New York Metropolitan Area &nbsp;·&nbsp; (862) 271-4341
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const dataRow = (label: string, value: string) => `
  <tr>
    <td style="padding:10px 0;border-bottom:1px solid rgba(168,178,193,0.1);">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td width="40%" style="font-family:Arial,sans-serif;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${BRAND_COLORS.gold};padding-right:16px;vertical-align:top;">
            ${label}
          </td>
          <td style="font-family:Georgia,serif;font-size:14px;color:${BRAND_COLORS.cream};vertical-align:top;">
            ${value || "—"}
          </td>
        </tr>
      </table>
    </td>
  </tr>
`;

// ── Company notification email ───────────────────────────────────────────────
export function buildCompanyQuoteEmail(data: QuoteFormData): string {
  const content = `
    <tr>
      <td style="background-color:${BRAND_COLORS.navyCard};padding:36px 40px;">
        <h2 style="margin:0 0 6px;font-family:Georgia,serif;font-size:22px;font-weight:300;color:${BRAND_COLORS.cream};">
          New Quote Request
        </h2>
        <p style="margin:0 0 28px;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};">
          A new transportation quote request has been submitted via the website.
        </p>

        <!-- Client Info -->
        <p style="margin:0 0 12px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
          Client Information
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(201,169,110,0.2);">
          ${dataRow("Name", data.name)}
          ${dataRow("Email", `<a href="mailto:${data.email}" style="color:${BRAND_COLORS.goldLight};text-decoration:none;">${data.email}</a>`)}
          ${dataRow("Phone", `<a href="tel:${data.phone}" style="color:${BRAND_COLORS.goldLight};text-decoration:none;">${data.phone}</a>`)}
        </table>

        <!-- Trip Details -->
        <p style="margin:24px 0 12px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
          Trip Details
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(201,169,110,0.2);">
          ${dataRow("Pickup", data.pickupAddress)}
          ${dataRow("Drop-off", data.dropoffAddress)}
          ${dataRow("Date", data.date)}
          ${dataRow("Time", data.time)}
          ${dataRow("Passengers", `${data.passengers} PAX`)}
          ${dataRow("Bags", `${data.bags} bag(s)`)}
          ${data.notes ? dataRow("Notes", data.notes) : ""}
        </table>

        <!-- Action button -->
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;">
          <tr>
            <td>
              <a href="mailto:${data.email}?subject=Your%20Kyzen%20Airport%20Service%20Quote"
                 style="display:inline-block;background-color:${BRAND_COLORS.gold};color:${BRAND_COLORS.obsidian};font-family:Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:14px 28px;text-decoration:none;">
                Reply to Client
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  `;

  return baseEmailWrapper(content);
}

// ── Customer confirmation email ──────────────────────────────────────────────
export function buildCustomerConfirmationEmail(data: QuoteFormData): string {
  const content = `
    <tr>
      <td style="background-color:${BRAND_COLORS.navyCard};padding:36px 40px;">
        <h2 style="margin:0 0 6px;font-family:Georgia,serif;font-size:24px;font-weight:300;color:${BRAND_COLORS.cream};">
          Request Received, ${data.name.split(" ")[0]}
        </h2>
        <p style="margin:0 0 28px;font-family:Arial,sans-serif;font-size:14px;color:${BRAND_COLORS.silver};line-height:1.7;">
          Thank you for your request. Our team has received your information and will contact you shortly with a personalized quote.
        </p>

        <!-- Summary box -->
        <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid rgba(201,169,110,0.2);margin-bottom:24px;">
          <tr>
            <td style="background-color:rgba(13,27,42,0.5);padding:20px 24px;">
              <p style="margin:0 0 14px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
                Your Trip Summary
              </p>
              <table width="100%" cellpadding="0" cellspacing="0">
                ${dataRow("Pickup", data.pickupAddress)}
                ${dataRow("Drop-off", data.dropoffAddress)}
                ${dataRow("Date", data.date)}
                ${dataRow("Time", data.time)}
                ${dataRow("Passengers", `${data.passengers} PAX`)}
                ${dataRow("Bags", `${data.bags} bag(s)`)}
              </table>
            </td>
          </tr>
        </table>

        <!-- What happens next -->
        <p style="margin:0 0 14px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
          What Happens Next
        </p>
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding:8px 0;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};line-height:1.6;">
              <span style="color:${BRAND_COLORS.gold};margin-right:8px;">1.</span>
              Our team will review your request within 1–2 hours.
            </td>
          </tr>
          <tr>
            <td style="padding:8px 0;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};line-height:1.6;">
              <span style="color:${BRAND_COLORS.gold};margin-right:8px;">2.</span>
              You will receive a personalized quote via email and phone.
            </td>
          </tr>
          <tr>
            <td style="padding:8px 0;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};line-height:1.6;">
              <span style="color:${BRAND_COLORS.gold};margin-right:8px;">3.</span>
              Confirm your booking and prepare for a premium experience.
            </td>
          </tr>
        </table>

        <!-- Divider -->
        <table width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0;">
          <tr>
            <td style="height:1px;background:linear-gradient(to right, rgba(201,169,110,0.3), transparent);"></td>
          </tr>
        </table>

        <!-- Contact info -->
        <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};">
          Need to reach us sooner?
        </p>
        <p style="margin:0;font-family:Arial,sans-serif;font-size:13px;">
          <a href="tel:8622714341" style="color:${BRAND_COLORS.goldLight};text-decoration:none;">(862) 271-4341</a>
          &nbsp;&nbsp;·&nbsp;&nbsp;
          <a href="mailto:info@kyzenairportservice.com" style="color:${BRAND_COLORS.goldLight};text-decoration:none;">info@kyzenairportservice.com</a>
        </p>
      </td>
    </tr>
  `;

  return baseEmailWrapper(content);
}

// ── Contact message email to company ────────────────────────────────────────
export function buildContactMessageEmail(data: {
  name: string;
  email: string;
  phone?: string;
  message: string;
}): string {
  const content = `
    <tr>
      <td style="background-color:${BRAND_COLORS.navyCard};padding:36px 40px;">
        <h2 style="margin:0 0 6px;font-family:Georgia,serif;font-size:22px;font-weight:300;color:${BRAND_COLORS.cream};">
          New Contact Message
        </h2>
        <p style="margin:0 0 28px;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};">
          A visitor submitted a contact form on the website.
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(201,169,110,0.2);">
          ${dataRow("Name", data.name)}
          ${dataRow("Email", `<a href="mailto:${data.email}" style="color:${BRAND_COLORS.goldLight};text-decoration:none;">${data.email}</a>`)}
          ${data.phone ? dataRow("Phone", `<a href="tel:${data.phone}" style="color:${BRAND_COLORS.goldLight};text-decoration:none;">${data.phone}</a>`) : ""}
          ${dataRow("Message", `<span style="white-space:pre-wrap;">${data.message}</span>`)}
        </table>
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;">
          <tr>
            <td>
              <a href="mailto:${data.email}"
                 style="display:inline-block;background-color:${BRAND_COLORS.gold};color:${BRAND_COLORS.obsidian};font-family:Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:14px 28px;text-decoration:none;">
                Reply to ${data.name}
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  `;

  return baseEmailWrapper(content);
}

export type QuoteDriverInfo = {
  name: string;
  phone: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear?: string;
  vehicleColor?: string;
  licensePlate?: string;
};

export type BookingEmailSummary = {
  name: string;
  email: string;
  phone: string;
  pickupAddress: string;
  dropoffAddress: string;
  date: string;
  time: string;
  passengers: string;
  bags: string;
  notes?: string;
  price: number;
  bookingRef: string;
  driver?: QuoteDriverInfo;
};

function formatUsd(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

function bookingSummaryTable(data: BookingEmailSummary, includeNotes = true) {
  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(201,169,110,0.2);">
      ${dataRow("Full Name", escapeHtml(data.name))}
      ${dataRow("Email", escapeHtml(data.email))}
      ${dataRow("Phone", `<a href="tel:${data.phone}" style="color:${BRAND_COLORS.goldLight};text-decoration:none;">${escapeHtml(data.phone)}</a>`)}
      ${dataRow("Pickup", escapeHtml(data.pickupAddress))}
      ${dataRow("Drop-off", escapeHtml(data.dropoffAddress))}
      ${dataRow("Date", escapeHtml(data.date))}
      ${dataRow("Time", escapeHtml(data.time))}
      ${dataRow("Passengers", `${escapeHtml(data.passengers)} PAX`)}
      ${dataRow("Bags", `${escapeHtml(data.bags)} bag(s)`)}
      ${includeNotes && data.notes ? dataRow("Notes", escapeHtml(data.notes)) : ""}
    </table>
  `;
}

// ── Admin quote reply email to customer ───────────────────────────────────────
export function buildAdminQuoteReplyEmail(data: {
  name: string;
  email: string;
  phone: string;
  pickupAddress: string;
  dropoffAddress: string;
  date: string;
  time: string;
  passengers: string;
  bags: string;
  notes?: string;
  price: number;
  message: string;
  bookingRef: string;
  confirmUrl: string;
  driver?: QuoteDriverInfo;
}) {
  const firstName = data.name.split(" ")[0];
  const formattedPrice = formatUsd(data.price);

  const vehicleLine = data.driver
    ? [
        `${escapeHtml(data.driver.vehicleMake)} ${escapeHtml(data.driver.vehicleModel)}`,
        data.driver.vehicleYear ? `(${escapeHtml(data.driver.vehicleYear)})` : "",
        data.driver.vehicleColor ? `· ${escapeHtml(data.driver.vehicleColor)}` : "",
      ]
        .filter(Boolean)
        .join(" ")
    : "";

  const driverSection = data.driver
    ? `
        <p style="margin:28px 0 12px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
          Your Assigned Chauffeur
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid rgba(201,169,110,0.25);margin-bottom:28px;">
          <tr>
            <td style="background-color:rgba(13,27,42,0.45);padding:20px 24px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                ${dataRow("Chauffeur", escapeHtml(data.driver.name))}
                ${dataRow("Phone", `<a href="tel:${data.driver.phone}" style="color:${BRAND_COLORS.goldLight};text-decoration:none;">${escapeHtml(data.driver.phone)}</a>`)}
                ${dataRow("Vehicle", vehicleLine)}
                ${data.driver.licensePlate ? dataRow("License Plate", escapeHtml(data.driver.licensePlate)) : ""}
              </table>
            </td>
          </tr>
        </table>
      `
    : `
        <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid rgba(201,169,110,0.15);margin-bottom:28px;">
          <tr>
            <td style="padding:16px 20px;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};line-height:1.6;">
              Your chauffeur will be assigned and confirmed shortly after you approve this quote.
            </td>
          </tr>
        </table>
      `;

  const content = `
    <tr>
      <td style="background-color:${BRAND_COLORS.navyCard};padding:36px 40px;">
        <p style="margin:0 0 6px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
          Your Personalized Quote
        </p>
        <h2 style="margin:0 0 20px;font-family:Georgia,serif;font-size:24px;font-weight:300;color:${BRAND_COLORS.cream};">
          Hello, ${escapeHtml(firstName)}
        </h2>
        <p style="margin:0 0 28px;font-family:Arial,sans-serif;font-size:14px;color:${BRAND_COLORS.silver};line-height:1.75;">
          ${escapeHtml(data.message).replace(/\n/g, "<br>")}
        </p>

        <p style="margin:0 0 12px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
          Please Review Your Details
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(201,169,110,0.2);margin-bottom:28px;">
          ${dataRow("Full Name", escapeHtml(data.name))}
          ${dataRow("Email", escapeHtml(data.email))}
          ${dataRow("Phone", `<a href="tel:${data.phone}" style="color:${BRAND_COLORS.goldLight};text-decoration:none;">${escapeHtml(data.phone)}</a>`)}
        </table>

        <p style="margin:0 0 12px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
          Trip Summary
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(201,169,110,0.2);margin-bottom:28px;">
          ${dataRow("Pickup", escapeHtml(data.pickupAddress))}
          ${dataRow("Drop-off", escapeHtml(data.dropoffAddress))}
          ${dataRow("Date", escapeHtml(data.date))}
          ${dataRow("Time", escapeHtml(data.time))}
          ${dataRow("Passengers", `${escapeHtml(data.passengers)} PAX`)}
          ${dataRow("Bags", `${escapeHtml(data.bags)} bag(s)`)}
          ${data.notes ? dataRow("Your Notes", escapeHtml(data.notes)) : ""}
        </table>

        ${driverSection}

        <table width="100%" cellpadding="0" cellspacing="0" style="border:2px solid rgba(201,169,110,0.35);margin-bottom:28px;">
          <tr>
            <td style="background-color:rgba(13,27,42,0.65);padding:24px 28px;text-align:center;">
              <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
                Total Quoted Price
              </p>
              <p style="margin:0;font-family:Georgia,serif;font-size:36px;font-weight:300;color:${BRAND_COLORS.cream};">
                ${formattedPrice}
              </p>
              <p style="margin:8px 0 0;font-family:Arial,sans-serif;font-size:11px;color:rgba(168,178,193,0.75);letter-spacing:1px;">
                Ref. ${escapeHtml(data.bookingRef)}
              </p>
            </td>
          </tr>
        </table>

        <p style="margin:0 0 16px;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};line-height:1.6;text-align:center;">
          Review everything above, then confirm on our secure booking page.
        </p>

        <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
          <tr>
            <td align="center">
              <a href="${data.confirmUrl}"
                 style="display:inline-block;background-color:${BRAND_COLORS.gold};color:${BRAND_COLORS.obsidian};font-family:Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:16px 32px;text-decoration:none;">
                Review &amp; Confirm Booking
              </a>
            </td>
          </tr>
        </table>

        <p style="margin:0;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};line-height:1.6;text-align:center;">
          Questions? Call <a href="tel:8622714341" style="color:${BRAND_COLORS.goldLight};text-decoration:none;">(862) 271-4341</a>
          or reply to this email.
        </p>
      </td>
    </tr>
  `;

  return baseEmailWrapper(content);
}

// ── Billing / invoice email after customer confirms ───────────────────────────
export function buildBillingInvoiceEmail(data: BookingEmailSummary) {
  const firstName = data.name.split(" ")[0];
  const formattedPrice = formatUsd(data.price);
  const invoiceDate = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const content = `
    <tr>
      <td style="background-color:${BRAND_COLORS.navyCard};padding:36px 40px;">
        <p style="margin:0 0 6px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
          Booking Confirmed — Invoice
        </p>
        <h2 style="margin:0 0 8px;font-family:Georgia,serif;font-size:24px;font-weight:300;color:${BRAND_COLORS.cream};">
          Thank you, ${escapeHtml(firstName)}
        </h2>
        <p style="margin:0 0 28px;font-family:Arial,sans-serif;font-size:14px;color:${BRAND_COLORS.silver};line-height:1.7;">
          Your booking is confirmed. Please find your invoice summary below.
        </p>

        <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid rgba(201,169,110,0.25);margin-bottom:28px;">
          <tr>
            <td style="padding:20px 24px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                ${dataRow("Invoice #", `INV-${escapeHtml(data.bookingRef)}`)}
                ${dataRow("Invoice Date", invoiceDate)}
                ${dataRow("Service Date", `${escapeHtml(data.date)} · ${escapeHtml(data.time)}`)}
              </table>
            </td>
          </tr>
        </table>

        <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid rgba(201,169,110,0.2);margin-bottom:28px;">
          <tr>
            <td style="background-color:rgba(13,27,42,0.45);padding:16px 20px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
              Service
            </td>
            <td align="right" style="background-color:rgba(13,27,42,0.45);padding:16px 20px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
              Amount
            </td>
          </tr>
          <tr>
            <td style="padding:18px 20px;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};line-height:1.6;border-top:1px solid rgba(168,178,193,0.1);">
              Luxury Airport Transfer<br/>
              <span style="font-size:12px;color:rgba(168,178,193,0.8);">${escapeHtml(data.pickupAddress)} → ${escapeHtml(data.dropoffAddress)}</span>
            </td>
            <td align="right" style="padding:18px 20px;font-family:Georgia,serif;font-size:16px;color:${BRAND_COLORS.cream};border-top:1px solid rgba(168,178,193,0.1);white-space:nowrap;">
              ${formattedPrice}
            </td>
          </tr>
          <tr>
            <td style="padding:18px 20px;font-family:Arial,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${BRAND_COLORS.gold};border-top:1px solid rgba(201,169,110,0.2);">
              Total Due
            </td>
            <td align="right" style="padding:18px 20px;font-family:Georgia,serif;font-size:22px;color:${BRAND_COLORS.cream};border-top:1px solid rgba(201,169,110,0.2);white-space:nowrap;">
              ${formattedPrice}
            </td>
          </tr>
        </table>

        <p style="margin:0 0 12px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
          Trip &amp; Billing Details
        </p>
        ${bookingSummaryTable(data)}

        <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid rgba(201,169,110,0.15);margin-top:28px;">
          <tr>
            <td style="padding:20px 24px;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};line-height:1.7;">
              <strong style="color:${BRAND_COLORS.cream};">Payment:</strong> Cash, card, or Zelle accepted. Payment is due at the end of service unless arranged otherwise.<br/><br/>
              Questions about your invoice? Reply to this email or call <a href="tel:8622714341" style="color:${BRAND_COLORS.goldLight};text-decoration:none;">(862) 271-4341</a>.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  `;

  return baseEmailWrapper(content);
}

// ── Driver / subcontractor job dispatch email ─────────────────────────────────
export function buildDriverJobSheetEmail(data: {
  booking: BookingEmailSummary;
  dispatchNote?: string;
  driverPayout?: number;
}) {
  const { booking } = data;
  const payoutLine =
    data.driverPayout && data.driverPayout > 0
      ? dataRow("Driver Payout", formatUsd(data.driverPayout))
      : "";

  const content = `
    <tr>
      <td style="background-color:${BRAND_COLORS.navyCard};padding:36px 40px;">
        <p style="margin:0 0 6px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
          Job Dispatch Sheet
        </p>
        <h2 style="margin:0 0 8px;font-family:Georgia,serif;font-size:22px;font-weight:300;color:${BRAND_COLORS.cream};">
          New Trip Assignment
        </h2>
        <p style="margin:0 0 24px;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};line-height:1.6;">
          Ref. <strong style="color:${BRAND_COLORS.cream};">${escapeHtml(booking.bookingRef)}</strong> — please review all details before the trip.
        </p>

        ${data.dispatchNote ? `
        <table width="100%" cellpadding="0" cellspacing="0" style="border-left:3px solid ${BRAND_COLORS.gold};margin-bottom:24px;">
          <tr>
            <td style="padding:12px 16px;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.cream};line-height:1.6;background-color:rgba(13,27,42,0.35);">
              <strong style="color:${BRAND_COLORS.gold};">Dispatch Note:</strong><br/>
              ${escapeHtml(data.dispatchNote).replace(/\n/g, "<br>")}
            </td>
          </tr>
        </table>` : ""}

        <p style="margin:0 0 12px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
          Customer — Contact On Arrival
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid rgba(201,169,110,0.25);margin-bottom:24px;">
          <tr>
            <td style="padding:18px 20px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                ${dataRow("Name", escapeHtml(booking.name))}
                ${dataRow("Phone", `<a href="tel:${booking.phone}" style="color:${BRAND_COLORS.goldLight};text-decoration:none;font-size:16px;font-weight:bold;">${escapeHtml(booking.phone)}</a>`)}
                ${dataRow("Email", escapeHtml(booking.email))}
              </table>
            </td>
          </tr>
        </table>

        <p style="margin:0 0 12px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND_COLORS.gold};">
          Trip Instructions
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid rgba(201,169,110,0.25);margin-bottom:24px;">
          <tr>
            <td style="padding:18px 20px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                ${dataRow("Date", escapeHtml(booking.date))}
                ${dataRow("Pickup Time", escapeHtml(booking.time))}
                ${dataRow("Pickup", `<strong style="color:${BRAND_COLORS.cream};">${escapeHtml(booking.pickupAddress)}</strong>`)}
                ${dataRow("Drop-off", `<strong style="color:${BRAND_COLORS.cream};">${escapeHtml(booking.dropoffAddress)}</strong>`)}
                ${dataRow("Passengers", `${escapeHtml(booking.passengers)} PAX`)}
                ${dataRow("Bags", `${escapeHtml(booking.bags)} bag(s)`)}
                ${booking.notes ? dataRow("Customer Notes", escapeHtml(booking.notes)) : ""}
                ${payoutLine}
              </table>
            </td>
          </tr>
        </table>

        <p style="margin:0;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};line-height:1.6;">
          Reply to this email or call <a href="tel:8622714341" style="color:${BRAND_COLORS.goldLight};text-decoration:none;">(862) 271-4341</a> if you have questions about this assignment.
        </p>
      </td>
    </tr>
  `;

  return baseEmailWrapper(content);
}

// ── Company notification when customer confirms online ──────────────────────────
export function buildBookingConfirmedCompanyEmail(data: BookingEmailSummary) {
  const content = `
    <tr>
      <td style="background-color:${BRAND_COLORS.navyCard};padding:36px 40px;">
        <h2 style="margin:0 0 8px;font-family:Georgia,serif;font-size:22px;font-weight:300;color:${BRAND_COLORS.cream};">
          Customer Confirmed Online
        </h2>
        <p style="margin:0 0 24px;font-family:Arial,sans-serif;font-size:13px;color:${BRAND_COLORS.silver};">
          ${escapeHtml(data.name)} confirmed booking <strong style="color:${BRAND_COLORS.cream};">${escapeHtml(data.bookingRef)}</strong> via the website. Invoice sent to customer.
        </p>
        ${bookingSummaryTable(data)}
        <p style="margin:24px 0 0;font-family:Georgia,serif;font-size:18px;color:${BRAND_COLORS.gold};">
          Total: ${formatUsd(data.price)}
        </p>
      </td>
    </tr>
  `;

  return baseEmailWrapper(content);
}
