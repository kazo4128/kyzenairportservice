import { NextRequest, NextResponse } from "next/server";
import {
  buildBillingInvoiceEmail,
  buildBookingConfirmedCompanyEmail,
} from "@/lib/email";
import { verifyBookingToken } from "@/lib/booking-token";
import { toBookingEmailSummary } from "@/lib/booking-summary";
import {
  COMPANY_EMAIL,
  QUOTE_FROM_EMAIL,
  getResendClient,
  sendEmail,
} from "@/lib/resend";
import { supabaseAdmin } from "@/lib/supabase";

const BOOKING_SELECT = `
  *,
  drivers(id, name, phone, vehicle_make, vehicle_model, vehicle_year, vehicle_color, license_plate)
`;

async function getBookingByToken(token: string) {
  const bookingId = verifyBookingToken(token);
  if (!bookingId) return null;

  const { data, error } = await supabaseAdmin
    .from("bookings")
    .select(BOOKING_SELECT)
    .eq("id", bookingId)
    .single();

  if (error || !data) return null;
  return data;
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Invalid confirmation link." }, { status: 400 });
  }

  const booking = await getBookingByToken(token);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const driver = booking.drivers;

  return NextResponse.json({
    booking: {
      ref: booking.id.slice(0, 8).toUpperCase(),
      status: booking.status,
      name: booking.name,
      email: booking.email,
      phone: booking.phone,
      pickup_address: booking.pickup_address,
      dropoff_address: booking.dropoff_address,
      date: booking.date,
      time: booking.time,
      passengers: booking.passengers,
      bags: booking.bags,
      notes: booking.notes,
      price: booking.price,
      driver: driver
        ? {
            name: driver.name,
            phone: driver.phone,
            vehicle: `${driver.vehicle_make} ${driver.vehicle_model}`,
            license_plate: driver.license_plate,
          }
        : null,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const token = body.token as string | undefined;

    if (!token) {
      return NextResponse.json({ error: "Invalid confirmation link." }, { status: 400 });
    }

    const booking = await getBookingByToken(token);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    if (booking.status === "confirmed") {
      return NextResponse.json({
        success: true,
        alreadyConfirmed: true,
        message: "This booking is already confirmed.",
      });
    }

    if (!booking.price || booking.price <= 0) {
      return NextResponse.json(
        { error: "This booking is not ready for confirmation yet." },
        { status: 400 }
      );
    }

    const summary = toBookingEmailSummary(booking);
    const resend = getResendClient();

    await Promise.all([
      sendEmail(
        resend,
        {
          from: QUOTE_FROM_EMAIL,
          to: [booking.email],
          subject: `Invoice INV-${summary.bookingRef} — Kyzen Airport Service`,
          html: buildBillingInvoiceEmail(summary),
          replyTo: COMPANY_EMAIL,
        },
        "customer invoice"
      ),
      sendEmail(
        resend,
        {
          from: QUOTE_FROM_EMAIL,
          to: [COMPANY_EMAIL],
          subject: `Customer Confirmed — ${booking.name} · ${summary.bookingRef}`,
          html: buildBookingConfirmedCompanyEmail(summary),
          replyTo: booking.email,
        },
        "company confirm notification"
      ),
    ]);

    const { error: updateError } = await supabaseAdmin
      .from("bookings")
      .update({ status: "confirmed" })
      .eq("id", booking.id);

    if (updateError) {
      console.error("[CONFIRM] Emails sent but status update failed:", updateError.message);
    }

    return NextResponse.json({
      success: true,
      message: "Booking confirmed. Invoice sent to your email.",
    });
  } catch (error) {
    console.error("[CONFIRM] Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to confirm booking.",
      },
      { status: 500 }
    );
  }
}
