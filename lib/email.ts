import type { QuoteFormData } from "@/types";
import { EMAIL_LOGO_CID } from "@/lib/resend";
import {
  EMAIL_BRAND,
  chargeBreakdownTable,
  dispatchNoteBanner,
  escapeHtml,
  fullWidthInfoBox,
  infoBox,
  metaChips,
  priceHighlightBox,
  sectionHeader,
  twoColumnRow,
} from "@/lib/email-layouts";
import { buildInvoiceBreakdown } from "@/lib/invoice-breakdown";
const baseEmailWrapper = (content: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Kyzen Airport Service</title>
</head>
<body style="margin:0;padding:0;background-color:${EMAIL_BRAND.obsidian};font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${EMAIL_BRAND.obsidian};padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;">
          <!-- Header -->
          <tr>
            <td style="background-color:${EMAIL_BRAND.obsidian};padding:28px 32px;border-top:3px solid ${EMAIL_BRAND.gold};text-align:center;">
              <img src="cid:${EMAIL_LOGO_CID}" alt="Kyzen Airport Service" width="400" style="display:block;margin:0 auto;max-width:400px;width:100%;height:auto;border:0;outline:none;" />
            </td>
          </tr>
          <!-- Content -->
          ${content}
          <!-- Footer -->
          <tr>
            <td style="background-color:${EMAIL_BRAND.navy};padding:24px 40px;border-top:1px solid rgba(201,169,110,0.15);text-align:center;">
              <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:11px;color:${EMAIL_BRAND.silver};letter-spacing:1px;">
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
          <td width="40%" style="font-family:Arial,sans-serif;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${EMAIL_BRAND.gold};padding-right:16px;vertical-align:top;">
            ${label}
          </td>
          <td style="font-family:Georgia,serif;font-size:14px;color:${EMAIL_BRAND.cream};vertical-align:top;">
            ${value || "—"}
          </td>
        </tr>
      </table>
    </td>
  </tr>
`;

function quoteMetaRows(data: QuoteFormData) {
  const rows: string[] = [];
  if (data.vehicleType) {
    rows.push(
      dataRow("Vehicle", escapeHtml(data.vehicleType.replace("_", " ").toUpperCase()))
    );
  }
  if (data.distanceMiles != null) {
    rows.push(dataRow("Distance", `${data.distanceMiles.toFixed(1)} miles`));
  }
  if (data.durationMinutes != null) {
    rows.push(dataRow("Est. Travel Time", `${data.durationMinutes} min`));
  }
  if (data.estimatedPriceLow != null && data.estimatedPriceHigh != null) {
    rows.push(
      dataRow(
        "Estimated Range",
        `$${data.estimatedPriceLow} – $${data.estimatedPriceHigh} (not final)`
      )
    );
  }
  return rows.join("");
}

// ── Company notification email ───────────────────────────────────────────────
export function buildCompanyQuoteEmail(data: QuoteFormData): string {
  const content = `
    <tr>
      <td style="background-color:${EMAIL_BRAND.navyCard};padding:36px 40px;">
        <h2 style="margin:0 0 6px;font-family:Georgia,serif;font-size:22px;font-weight:300;color:${EMAIL_BRAND.cream};">
          New Quote Request
        </h2>
        <p style="margin:0 0 28px;font-family:Arial,sans-serif;font-size:13px;color:${EMAIL_BRAND.silver};">
          A new transportation quote request has been submitted via the website.
        </p>

        <!-- Client Info -->
        <p style="margin:0 0 12px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
          Client Information
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(201,169,110,0.2);">
          ${dataRow("Name", data.name)}
          ${dataRow("Email", `<a href="mailto:${data.email}" style="color:${EMAIL_BRAND.goldLight};text-decoration:none;">${data.email}</a>`)}
          ${dataRow("Phone", `<a href="tel:${data.phone}" style="color:${EMAIL_BRAND.goldLight};text-decoration:none;">${data.phone}</a>`)}
        </table>

        <!-- Trip Details -->
        <p style="margin:24px 0 12px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
          Trip Details
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(201,169,110,0.2);">
          ${dataRow("Pickup", data.pickupAddress)}
          ${dataRow("Drop-off", data.dropoffAddress)}
          ${dataRow("Date", data.date)}
          ${dataRow("Time", data.time)}
          ${dataRow("Passengers", `${data.passengers} PAX`)}
          ${dataRow("Bags", `${data.bags} bag(s)`)}
          ${quoteMetaRows(data)}
          ${data.notes ? dataRow("Notes", data.notes) : ""}
        </table>

        <!-- Action button -->
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;">
          <tr>
            <td>
              <a href="mailto:${data.email}?subject=Your%20Kyzen%20Airport%20Service%20Quote"
                 style="display:inline-block;background-color:${EMAIL_BRAND.gold};color:${EMAIL_BRAND.obsidian};font-family:Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:14px 28px;text-decoration:none;">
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
      <td style="background-color:${EMAIL_BRAND.navyCard};padding:36px 40px;">
        <h2 style="margin:0 0 6px;font-family:Georgia,serif;font-size:24px;font-weight:300;color:${EMAIL_BRAND.cream};">
          Request Received, ${data.name.split(" ")[0]}
        </h2>
        <p style="margin:0 0 28px;font-family:Arial,sans-serif;font-size:14px;color:${EMAIL_BRAND.silver};line-height:1.7;">
          Thank you for your request. Our team has received your information and will contact you shortly with a personalized quote.
        </p>

        <!-- Summary box -->
        <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid rgba(201,169,110,0.2);margin-bottom:24px;">
          <tr>
            <td style="background-color:rgba(13,27,42,0.5);padding:20px 24px;">
              <p style="margin:0 0 14px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
                Your Trip Summary
              </p>
              <table width="100%" cellpadding="0" cellspacing="0">
                ${dataRow("Pickup", data.pickupAddress)}
                ${dataRow("Drop-off", data.dropoffAddress)}
                ${dataRow("Date", data.date)}
                ${dataRow("Time", data.time)}
                ${dataRow("Passengers", `${data.passengers} PAX`)}
                ${dataRow("Bags", `${data.bags} bag(s)`)}
                ${quoteMetaRows(data)}
              </table>
            </td>
          </tr>
        </table>

        <!-- What happens next -->
        <p style="margin:0 0 14px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
          What Happens Next
        </p>
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding:8px 0;font-family:Arial,sans-serif;font-size:13px;color:${EMAIL_BRAND.silver};line-height:1.6;">
              <span style="color:${EMAIL_BRAND.gold};margin-right:8px;">1.</span>
              Our team will review your request within 1–2 hours.
            </td>
          </tr>
          <tr>
            <td style="padding:8px 0;font-family:Arial,sans-serif;font-size:13px;color:${EMAIL_BRAND.silver};line-height:1.6;">
              <span style="color:${EMAIL_BRAND.gold};margin-right:8px;">2.</span>
              You will receive a personalized quote via email and phone.
            </td>
          </tr>
          <tr>
            <td style="padding:8px 0;font-family:Arial,sans-serif;font-size:13px;color:${EMAIL_BRAND.silver};line-height:1.6;">
              <span style="color:${EMAIL_BRAND.gold};margin-right:8px;">3.</span>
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
        <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:13px;color:${EMAIL_BRAND.silver};">
          Need to reach us sooner?
        </p>
        <p style="margin:0;font-family:Arial,sans-serif;font-size:13px;">
          <a href="tel:8622714341" style="color:${EMAIL_BRAND.goldLight};text-decoration:none;">(862) 271-4341</a>
          &nbsp;&nbsp;·&nbsp;&nbsp;
          <a href="mailto:info@kyzenairportservice.com" style="color:${EMAIL_BRAND.goldLight};text-decoration:none;">info@kyzenairportservice.com</a>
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
      <td style="background-color:${EMAIL_BRAND.navyCard};padding:36px 40px;">
        <h2 style="margin:0 0 6px;font-family:Georgia,serif;font-size:22px;font-weight:300;color:${EMAIL_BRAND.cream};">
          New Contact Message
        </h2>
        <p style="margin:0 0 28px;font-family:Arial,sans-serif;font-size:13px;color:${EMAIL_BRAND.silver};">
          A visitor submitted a contact form on the website.
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(201,169,110,0.2);">
          ${dataRow("Name", data.name)}
          ${dataRow("Email", `<a href="mailto:${data.email}" style="color:${EMAIL_BRAND.goldLight};text-decoration:none;">${data.email}</a>`)}
          ${data.phone ? dataRow("Phone", `<a href="tel:${data.phone}" style="color:${EMAIL_BRAND.goldLight};text-decoration:none;">${data.phone}</a>`) : ""}
          ${dataRow("Message", `<span style="white-space:pre-wrap;">${data.message}</span>`)}
        </table>
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;">
          <tr>
            <td>
              <a href="mailto:${data.email}"
                 style="display:inline-block;background-color:${EMAIL_BRAND.gold};color:${EMAIL_BRAND.obsidian};font-family:Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:14px 28px;text-decoration:none;">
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
  vehicleType?: string;
  distanceMiles?: number;
  durationMinutes?: number;
  estimatedPriceLow?: number;
  estimatedPriceHigh?: number;
};
function formatUsd(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

function formatVehicleLabel(vehicleType?: string) {
  if (!vehicleType) return "";
  return vehicleType.replace(/_/g, " ").toUpperCase();
}

function tripMetaChips(data: {
  vehicleType?: string;
  distanceMiles?: number;
  durationMinutes?: number;
  estimatedPriceLow?: number;
  estimatedPriceHigh?: number;
}) {
  const chips: string[] = [];
  const vehicle = formatVehicleLabel(data.vehicleType);
  if (vehicle) chips.push(`Vehicle: ${escapeHtml(vehicle)}`);
  if (data.distanceMiles != null) chips.push(`${data.distanceMiles.toFixed(1)} mi`);
  if (data.durationMinutes != null) chips.push(`${data.durationMinutes} min`);
  if (data.estimatedPriceLow != null && data.estimatedPriceHigh != null) {
    chips.push(`Est. $${data.estimatedPriceLow}–$${data.estimatedPriceHigh}`);
  }
  return metaChips(chips);
}
function bookingSummaryTable(data: BookingEmailSummary, includeNotes = true) {
  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(201,169,110,0.2);">
      ${dataRow("Full Name", escapeHtml(data.name))}
      ${dataRow("Email", escapeHtml(data.email))}
      ${dataRow("Phone", `<a href="tel:${data.phone}" style="color:${EMAIL_BRAND.goldLight};text-decoration:none;">${escapeHtml(data.phone)}</a>`)}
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
  vehicleType?: string;
  distanceMiles?: number;
  durationMinutes?: number;
  estimatedPriceLow?: number;
  estimatedPriceHigh?: number;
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
        ${sectionHeader("Your Assigned Chauffeur")}
        ${twoColumnRow(
          infoBox("Chauffeur", escapeHtml(data.driver.name)),
          infoBox(
            "Phone",
            `<a href="tel:${data.driver.phone}" style="color:${EMAIL_BRAND.goldLight};text-decoration:none;">${escapeHtml(data.driver.phone)}</a>`,
            { highlight: true }
          )
        )}
        ${twoColumnRow(
          infoBox("Vehicle", vehicleLine || "—"),
          infoBox(
            "License Plate",
            data.driver.licensePlate ? escapeHtml(data.driver.licensePlate) : "—"
          )
        )}
      `
    : fullWidthInfoBox(
        "Chauffeur",
        "Your chauffeur will be assigned and confirmed shortly after you approve this quote."
      );

  const content = `
    <tr>
      <td style="background-color:${EMAIL_BRAND.navyCard};padding:36px 40px;">
        <p style="margin:0 0 6px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
          Your Personalized Quote
        </p>
        <h2 style="margin:0 0 16px;font-family:Georgia,serif;font-size:24px;font-weight:300;color:${EMAIL_BRAND.cream};">
          Hello, ${escapeHtml(firstName)}
        </h2>
        <p style="margin:0 0 24px;font-family:Arial,sans-serif;font-size:14px;color:${EMAIL_BRAND.silver};line-height:1.75;">
          ${escapeHtml(data.message).replace(/\n/g, "<br>")}
        </p>

        ${sectionHeader("Trip Route")}
        ${twoColumnRow(
          infoBox("Pickup (PU)", escapeHtml(data.pickupAddress), { highlight: true }),
          infoBox("Drop-off (DO)", escapeHtml(data.dropoffAddress), { highlight: true })
        )}
        ${twoColumnRow(
          infoBox("Service Date", escapeHtml(data.date)),
          infoBox("Pickup Time", escapeHtml(data.time))
        )}
        ${twoColumnRow(
          infoBox("Passengers", `${escapeHtml(data.passengers)} PAX`),
          infoBox("Bags", `${escapeHtml(data.bags)} bag(s)`)
        )}
        ${tripMetaChips(data)}
        ${data.notes ? fullWidthInfoBox("Your Notes", escapeHtml(data.notes)) : ""}

        ${driverSection}

        ${priceHighlightBox({
          label: "Total Quoted Price",
          amount: formattedPrice,
          sublabel: `Ref. ${escapeHtml(data.bookingRef)} · Final rate confirmed by our team`,
          buttonLabel: "Review & Confirm Booking",
          buttonHref: data.confirmUrl,
        })}

        <p style="margin:0;font-family:Arial,sans-serif;font-size:13px;color:${EMAIL_BRAND.silver};line-height:1.6;text-align:center;">
          Questions? Call <a href="tel:8622714341" style="color:${EMAIL_BRAND.goldLight};text-decoration:none;">(862) 271-4341</a>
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
  const invoiceDate = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const breakdown = buildInvoiceBreakdown({
    totalPrice: data.price,
    pickupAddress: data.pickupAddress,
    dropoffAddress: data.dropoffAddress,
    distanceMiles: data.distanceMiles,
    vehicleType: data.vehicleType,
  });

  const content = `
    <tr>
      <td style="background-color:${EMAIL_BRAND.navyCard};padding:36px 40px;">
        <p style="margin:0 0 6px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
          Booking Confirmed — Invoice
        </p>
        <h2 style="margin:0 0 8px;font-family:Georgia,serif;font-size:24px;font-weight:300;color:${EMAIL_BRAND.cream};">
          Thank you, ${escapeHtml(firstName)}
        </h2>
        <p style="margin:0 0 24px;font-family:Arial,sans-serif;font-size:14px;color:${EMAIL_BRAND.silver};line-height:1.7;">
          Your booking is confirmed. Itemized charges and applicable county tax are listed below.
        </p>

        ${twoColumnRow(
          infoBox("Invoice #", `INV-${escapeHtml(data.bookingRef)}`),
          infoBox("Invoice Date", invoiceDate)
        )}
        ${twoColumnRow(
          infoBox("Service Date", escapeHtml(data.date)),
          infoBox("Pickup Time", escapeHtml(data.time))
        )}
        ${twoColumnRow(
          infoBox("Tax Jurisdiction", breakdown.countyLabel),
          infoBox("Tax Rate", breakdown.taxRatePercent)
        )}
        ${tripMetaChips(data)}

        ${sectionHeader("Service Charges")}
        ${chargeBreakdownTable(breakdown, formatUsd)}

        ${sectionHeader("Trip & Billing Details")}
        ${twoColumnRow(
          infoBox("Pickup (PU)", escapeHtml(data.pickupAddress), { highlight: true }),
          infoBox("Drop-off (DO)", escapeHtml(data.dropoffAddress), { highlight: true })
        )}
        ${twoColumnRow(
          infoBox("Passengers", `${escapeHtml(data.passengers)} PAX`),
          infoBox("Bags", `${escapeHtml(data.bags)} bag(s)`)
        )}
        ${twoColumnRow(
          infoBox("Bill To", escapeHtml(data.name)),
          infoBox(
            "Contact",
            `<a href="tel:${data.phone}" style="color:${EMAIL_BRAND.goldLight};text-decoration:none;">${escapeHtml(data.phone)}</a><br/><span style="font-size:12px;">${escapeHtml(data.email)}</span>`
          )
        )}
        ${data.notes ? fullWidthInfoBox("Trip Notes", escapeHtml(data.notes)) : ""}

        <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${EMAIL_BRAND.borderSoft};margin-top:8px;">
          <tr>
            <td style="padding:20px 24px;font-family:Arial,sans-serif;font-size:13px;color:${EMAIL_BRAND.silver};line-height:1.7;">
              <strong style="color:${EMAIL_BRAND.cream};">Payment:</strong> Cash, card, or Zelle accepted. Payment is due at the end of service unless arranged otherwise.<br/><br/>
              Questions about your invoice? Reply to this email or call <a href="tel:8622714341" style="color:${EMAIL_BRAND.goldLight};text-decoration:none;">(862) 271-4341</a>.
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
  const payoutFormatted =
    data.driverPayout && data.driverPayout > 0 ? formatUsd(data.driverPayout) : "";

  const content = `
    <tr>
      <td style="background-color:${EMAIL_BRAND.navyCard};padding:36px 40px;">
        <p style="margin:0 0 6px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
          Job Dispatch Sheet
        </p>
        <h2 style="margin:0 0 8px;font-family:Georgia,serif;font-size:22px;font-weight:300;color:${EMAIL_BRAND.cream};">
          New Trip Assignment
        </h2>
        <p style="margin:0 0 20px;font-family:Arial,sans-serif;font-size:13px;color:${EMAIL_BRAND.silver};line-height:1.6;">
          Ref. <strong style="color:${EMAIL_BRAND.cream};">${escapeHtml(booking.bookingRef)}</strong> — review all details before the trip.
        </p>

        ${data.dispatchNote ? dispatchNoteBanner(data.dispatchNote) : ""}

        ${sectionHeader("Customer — Contact On Arrival")}
        ${twoColumnRow(
          infoBox("Passenger Name", escapeHtml(booking.name)),
          infoBox(
            "Phone",
            `<a href="tel:${booking.phone}" style="color:${EMAIL_BRAND.goldLight};text-decoration:none;font-size:16px;font-weight:bold;">${escapeHtml(booking.phone)}</a>`,
            { highlight: true }
          )
        )}
        ${fullWidthInfoBox("Email", escapeHtml(booking.email))}

        ${sectionHeader("Trip Route & Schedule")}
        ${twoColumnRow(
          infoBox("Pickup (PU)", escapeHtml(booking.pickupAddress), { highlight: true }),
          infoBox("Drop-off (DO)", escapeHtml(booking.dropoffAddress), { highlight: true })
        )}
        ${twoColumnRow(
          infoBox("Service Date", escapeHtml(booking.date)),
          infoBox("Pickup Time", escapeHtml(booking.time))
        )}
        ${twoColumnRow(
          infoBox("Passengers", `${escapeHtml(booking.passengers)} PAX`),
          infoBox("Bags", `${escapeHtml(booking.bags)} bag(s)`)
        )}
        ${tripMetaChips(booking)}
        ${booking.notes ? fullWidthInfoBox("Customer Notes", escapeHtml(booking.notes)) : ""}

        ${payoutFormatted ? sectionHeader("Driver Compensation") : ""}
        ${
          payoutFormatted
            ? priceHighlightBox({
                label: "Driver Payout",
                amount: payoutFormatted,
                sublabel: "Reply to confirm this assignment",
              })
            : ""
        }

        <p style="margin:16px 0 0;font-family:Arial,sans-serif;font-size:13px;color:${EMAIL_BRAND.silver};line-height:1.6;">
          Questions? Reply to this email or call <a href="tel:8622714341" style="color:${EMAIL_BRAND.goldLight};text-decoration:none;">(862) 271-4341</a>.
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
      <td style="background-color:${EMAIL_BRAND.navyCard};padding:36px 40px;">
        <h2 style="margin:0 0 8px;font-family:Georgia,serif;font-size:22px;font-weight:300;color:${EMAIL_BRAND.cream};">
          Customer Confirmed Online
        </h2>
        <p style="margin:0 0 24px;font-family:Arial,sans-serif;font-size:13px;color:${EMAIL_BRAND.silver};">
          ${escapeHtml(data.name)} confirmed booking <strong style="color:${EMAIL_BRAND.cream};">${escapeHtml(data.bookingRef)}</strong> via the website. Invoice sent to customer.
        </p>
        ${bookingSummaryTable(data)}
        <p style="margin:24px 0 0;font-family:Georgia,serif;font-size:18px;color:${EMAIL_BRAND.gold};">
          Total: ${formatUsd(data.price)}
        </p>
      </td>
    </tr>
  `;

  return baseEmailWrapper(content);
}
