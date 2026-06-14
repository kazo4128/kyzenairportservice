import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { buildDriverJobSheetEmail } from "@/lib/email";
import { toBookingEmailSummary } from "@/lib/booking-summary";
import {
  COMPANY_EMAIL,
  QUOTE_FROM_EMAIL,
  getResendClient,
  sendEmail,
} from "@/lib/resend";
import { supabaseAdmin } from "@/lib/supabase";

const dispatchSchema = z.object({
  email: z.string().email("Enter a valid driver email."),
  dispatch_note: z.string().optional(),
  driver_payout: z.number().positive().optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const parsed = dispatchSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid request." },
      { status: 400 }
    );
  }

  const { email, dispatch_note, driver_payout } = parsed.data;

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
    const summary = toBookingEmailSummary(booking, { requirePrice: false });
    const resend = getResendClient();

    await sendEmail(
      resend,
      {
        from: QUOTE_FROM_EMAIL,
        to: [email],
        subject: `Job Dispatch ${summary.bookingRef} — ${booking.date} ${booking.time}`,
        html: buildDriverJobSheetEmail({
          booking: summary,
          dispatchNote: dispatch_note,
          driverPayout: driver_payout,
        }),
        replyTo: COMPANY_EMAIL,
      },
      "driver dispatch"
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send dispatch email." },
      { status: 400 }
    );
  }
}
