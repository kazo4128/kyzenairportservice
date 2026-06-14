export const EMAIL_BRAND = {
  obsidian: "#080808",
  navy: "#0d1b2a",
  navyCard: "#0f2035",
  navyPanel: "#152843",
  gold: "#c9a96e",
  goldLight: "#d4b882",
  silver: "#a8b2c1",
  cream: "#fafafa",
  border: "rgba(201,169,110,0.22)",
  borderSoft: "rgba(168,178,193,0.12)",
} as const;

export function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function sectionHeader(title: string) {
  return `
    <p style="margin:0 0 12px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
      ${title}
    </p>
  `;
}

export function infoBox(label: string, value: string, options?: { highlight?: boolean }) {
  const bg = options?.highlight
    ? `background-color:${EMAIL_BRAND.navyPanel};`
    : `background-color:rgba(13,27,42,0.45);`;

  return `
    <td width="50%" valign="top" style="padding:4px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${EMAIL_BRAND.border};${bg}">
        <tr>
          <td style="padding:14px 16px;">
            <p style="margin:0 0 6px;font-family:Arial,sans-serif;font-size:9px;letter-spacing:2px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
              ${label}
            </p>
            <p style="margin:0;font-family:Georgia,serif;font-size:14px;line-height:1.5;color:${EMAIL_BRAND.cream};">
              ${value || "—"}
            </p>
          </td>
        </tr>
      </table>
    </td>
  `;
}

export function fullWidthInfoBox(label: string, value: string) {
  return `
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${EMAIL_BRAND.border};background-color:rgba(13,27,42,0.45);margin-bottom:12px;">
      <tr>
        <td style="padding:14px 16px;">
          <p style="margin:0 0 6px;font-family:Arial,sans-serif;font-size:9px;letter-spacing:2px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
            ${label}
          </p>
          <p style="margin:0;font-family:Georgia,serif;font-size:14px;line-height:1.5;color:${EMAIL_BRAND.cream};">
            ${value || "—"}
          </p>
        </td>
      </tr>
    </table>
  `;
}

export function twoColumnRow(left: string, right: string) {
  return `
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:8px;">
      <tr>
        ${left}
        ${right}
      </tr>
    </table>
  `;
}

export function chargeRow(label: string, amount: string, options?: { bold?: boolean }) {
  const labelStyle = options?.bold
    ? `font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${EMAIL_BRAND.gold};font-weight:700;`
    : `font-size:13px;color:${EMAIL_BRAND.silver};line-height:1.6;`;
  const amountStyle = options?.bold
    ? `font-family:Georgia,serif;font-size:22px;color:${EMAIL_BRAND.cream};`
    : `font-family:Georgia,serif;font-size:16px;color:${EMAIL_BRAND.cream};`;

  return `
    <tr>
      <td style="padding:16px 20px;${labelStyle}border-top:1px solid ${EMAIL_BRAND.borderSoft};">
        ${label}
      </td>
      <td align="right" style="padding:16px 20px;${amountStyle}border-top:1px solid ${EMAIL_BRAND.borderSoft};white-space:nowrap;">
        ${amount}
      </td>
    </tr>
  `;
}

export function chargeBreakdownTable(
  breakdown: {
    lines: Array<{ label: string; amount: number; detail?: string }>;
    totalDue: number;
  },
  formatAmount: (value: number) => string
) {
  const itemRows = breakdown.lines
    .map((line) => {
      const label = line.detail
        ? `${line.label}<br/><span style="font-size:11px;color:rgba(168,178,193,0.75);">${line.detail}</span>`
        : line.label;
      return chargeRow(label, formatAmount(line.amount));
    })
    .join("");

  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${EMAIL_BRAND.border};margin-bottom:24px;">
      <tr>
        <td style="background-color:rgba(13,27,42,0.45);padding:14px 20px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
          Charges &amp; Fees
        </td>
        <td align="right" style="background-color:rgba(13,27,42,0.45);padding:14px 20px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
          Amount (USD)
        </td>
      </tr>
      ${itemRows}
      ${chargeRow("Total Due (USD)", formatAmount(breakdown.totalDue), { bold: true })}
    </table>
  `;
}

export function priceHighlightBox(options: {
  label: string;
  amount: string;
  sublabel?: string;
  buttonLabel?: string;
  buttonHref?: string;
}) {
  const button =
    options.buttonLabel && options.buttonHref
      ? `
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;">
          <tr>
            <td align="center">
              <a href="${options.buttonHref}"
                 style="display:inline-block;background-color:${EMAIL_BRAND.gold};color:${EMAIL_BRAND.obsidian};font-family:Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:16px 32px;text-decoration:none;">
                ${options.buttonLabel}
              </a>
            </td>
          </tr>
        </table>
      `
      : "";

  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="border:2px solid rgba(201,169,110,0.35);margin-bottom:24px;">
      <tr>
        <td style="background-color:rgba(13,27,42,0.65);padding:28px 24px;text-align:center;">
          <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
            ${options.label}
          </p>
          <p style="margin:0;font-family:Georgia,serif;font-size:38px;font-weight:300;color:${EMAIL_BRAND.cream};">
            ${options.amount}
          </p>
          ${
            options.sublabel
              ? `<p style="margin:10px 0 0;font-family:Arial,sans-serif;font-size:11px;color:rgba(168,178,193,0.75);letter-spacing:1px;">${options.sublabel}</p>`
              : ""
          }
          ${button}
        </td>
      </tr>
    </table>
  `;
}

export function dispatchNoteBanner(note: string) {
  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="border-left:3px solid ${EMAIL_BRAND.gold};margin-bottom:24px;">
      <tr>
        <td style="padding:14px 18px;font-family:Arial,sans-serif;font-size:13px;color:${EMAIL_BRAND.cream};line-height:1.6;background-color:rgba(13,27,42,0.35);">
          <strong style="color:${EMAIL_BRAND.gold};">Dispatch Note</strong><br/>
          ${escapeHtml(note).replace(/\n/g, "<br>")}
        </td>
      </tr>
    </table>
  `;
}

export function signatureBlock() {
  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px dashed rgba(201,169,110,0.35);margin-top:24px;">
      <tr>
        <td style="padding:20px 24px;">
          <p style="margin:0 0 16px;font-family:Arial,sans-serif;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${EMAIL_BRAND.gold};">
            Driver Acknowledgment
          </p>
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td width="50%" style="padding-right:12px;vertical-align:top;">
                <p style="margin:0 0 28px;font-family:Arial,sans-serif;font-size:12px;color:${EMAIL_BRAND.silver};">Driver Signature</p>
                <div style="border-bottom:1px solid ${EMAIL_BRAND.borderSoft};height:1px;"></div>
              </td>
              <td width="50%" style="padding-left:12px;vertical-align:top;">
                <p style="margin:0 0 28px;font-family:Arial,sans-serif;font-size:12px;color:${EMAIL_BRAND.silver};">Date / Time</p>
                <div style="border-bottom:1px solid ${EMAIL_BRAND.borderSoft};height:1px;"></div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `;
}

export function metaChips(items: string[]) {
  if (items.length === 0) return "";
  const chips = items
    .map(
      (item) => `
      <td style="padding:4px 6px 4px 0;">
        <span style="display:inline-block;padding:6px 10px;border:1px solid ${EMAIL_BRAND.border};font-family:Arial,sans-serif;font-size:11px;color:${EMAIL_BRAND.silver};">
          ${item}
        </span>
      </td>
    `
    )
    .join("");

  return `
    <table cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;">
      <tr>${chips}</tr>
    </table>
  `;
}
