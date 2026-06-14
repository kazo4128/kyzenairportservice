import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { buildBillingInvoiceEmail } from "@/lib/email";
import { toBookingEmailSummary } from "@/lib/booking-summary";
import {
  COMPANY_EMAIL,
  QUOTE_FROM_EMAIL,
  getResendClient,
  sendEmail,
} from "@/lib/resend";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const { data: booking, error } = await supabaseAdmin
    .from("bookings")
    .select(
      "*, drivers(id, name, phone, vehicle_make, vehicle_model, vehicle_year, vehicle_color, license_plate)"
    )
    .eq("id", id)
    .single();

  if (error || !booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  try {
    const summary = toBookingEmailSummary(booking);
    const resend = getResendClient();

    await sendEmail(
      resend,
      {
        from: QUOTE_FROM_EMAIL,
        to: [booking.email],
        subject: `Invoice INV-${summary.bookingRef} — Kyzen Airport Service`,
        html: buildBillingInvoiceEmail(summary),
        replyTo: COMPANY_EMAIL,
      },
      "manual invoice"
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send invoice." },
      { status: 400 }
    );
  }
}
