import crypto from "crypto";
import { getSiteUrl } from "@/lib/env";

const UUID_LENGTH = 36;
const TOKEN_SEP = "~";

function getSecret() {
  const secret = process.env.NEXTAUTH_SECRET || process.env.BOOKING_TOKEN_SECRET;
  if (!secret) {
    throw new Error("Booking token secret is not configured.");
  }
  return secret;
}

function sign(bookingId: string) {
  return crypto.createHmac("sha256", getSecret()).update(bookingId).digest("base64url");
}

export function createBookingToken(bookingId: string) {
  return `${bookingId}${TOKEN_SEP}${sign(bookingId)}`;
}

function parseTokenParts(token: string): { bookingId: string; signature: string } | null {
  if (token.length < UUID_LENGTH + 2) return null;

  const bookingId = token.slice(0, UUID_LENGTH);
  const separator = token.charAt(UUID_LENGTH);

  // UUID is always 36 chars — parse by position so email clients can't break the link
  // by changing "~" to "-" or stripping characters inside the UUID.
  if (["~", ".", "-"].includes(separator)) {
    const signature = token.slice(UUID_LENGTH + 1);
    if (bookingId && signature) {
      return { bookingId, signature };
    }
  }

  // Legacy fallback: separator anywhere in string
  const sepIndex = token.includes(TOKEN_SEP)
    ? token.indexOf(TOKEN_SEP)
    : token.lastIndexOf(".");
  if (sepIndex <= 0) return null;

  const legacyBookingId = token.slice(0, sepIndex);
  const legacySignature = token.slice(sepIndex + 1);
  if (!legacyBookingId || !legacySignature) return null;

  return { bookingId: legacyBookingId, signature: legacySignature };
}

export function verifyBookingToken(token: string): string | null {
  const parts = parseTokenParts(token);
  if (!parts) return null;

  const expected = sign(parts.bookingId);

  try {
    const sigBuf = Buffer.from(parts.signature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  } catch {
    return null;
  }

  return parts.bookingId;
}

export function getBookingConfirmUrl(bookingId: string) {
  const token = encodeURIComponent(createBookingToken(bookingId));
  return `${getSiteUrl()}/confirm?token=${token}`;
}
