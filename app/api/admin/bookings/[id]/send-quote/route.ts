import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getBookingConfirmUrl } from "@/lib/booking-token";
import { buildAdminQuoteReplyEmail } from "@/lib/email";
import {
  COMPANY_EMAIL,
  QUOTE_FROM_EMAIL,
  getResendClient,
  sendEmail,
} from "@/lib/resend";
import { supabaseAdmin } from "@/lib/supabase";

const sendQuoteSchema = z.object({
  price: z.number().positive("Price must be greater than zero."),
  message: z.string().min(20, "Message must be at least 20 characters."),
  driver_id: z.string().uuid().nullable().optional(),
  confirmBooking: z.boolean().optional().default(false),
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
  const parsed = sendQuoteSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid request." },
      { status: 400 }
    );
  }

  const { price, message, confirmBooking, driver_id } = parsed.data;

  const { data: booking, error: fetchError } = await supabaseAdmin
    .from("bookings")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const assignedDriverId = driver_id ?? booking.driver_id ?? null;
  let driverInfo:
    | {
        name: string;
        phone: string;
        vehicleMake: string;
        vehicleModel: string;
        vehicleYear?: string;
        vehicleColor?: string;
        licensePlate?: string;
      }
    | undefined;

  if (assignedDriverId) {
    const { data: driver, error: driverError } = await supabaseAdmin
      .from("drivers")
      .select(
        "name, phone, vehicle_make, vehicle_model, vehicle_year, vehicle_color, license_plate"
      )
      .eq("id", assignedDriverId)
      .single();

    if (driverError || !driver) {
      return NextResponse.json({ error: "Selected driver not found." }, { status: 400 });
    }

    driverInfo = {
      name: driver.name,
      phone: driver.phone,
      vehicleMake: driver.vehicle_make,
      vehicleModel: driver.vehicle_model,
      vehicleYear: driver.vehicle_year ?? undefined,
      vehicleColor: driver.vehicle_color ?? undefined,
      licensePlate: driver.license_plate ?? undefined,
    };
  }

  const bookingRef = booking.id.slice(0, 8).toUpperCase();
  const resend = getResendClient();

  await sendEmail(
    resend,
    {
      from: QUOTE_FROM_EMAIL,
      to: [booking.email],
      subject: `Your Quote — $${price.toFixed(2)} · Kyzen Airport Service`,
      html: buildAdminQuoteReplyEmail({
        name: booking.name,
        email: booking.email,
        phone: booking.phone,
        pickupAddress: booking.pickup_address,
        dropoffAddress: booking.dropoff_address,
        date: booking.date,
        time: booking.time,
        passengers: booking.passengers,
        bags: booking.bags,
        notes: booking.notes ?? undefined,
        price,
        message,
        bookingRef,
        confirmUrl: getBookingConfirmUrl(booking.id),
        driver: driverInfo,
        vehicleType: booking.vehicle_type ?? undefined,
        distanceMiles:
          booking.distance_miles != null ? Number(booking.distance_miles) : undefined,
        durationMinutes:
          booking.duration_minutes != null
            ? Number(booking.duration_minutes)
            : undefined,
        estimatedPriceLow:
          booking.estimated_price_low != null
            ? Number(booking.estimated_price_low)
            : undefined,
        estimatedPriceHigh:
          booking.estimated_price_high != null
            ? Number(booking.estimated_price_high)
            : undefined,
      }),
      replyTo: COMPANY_EMAIL,
    },
    "admin quote reply"
  );

  const { data: updatedBooking, error: updateError } = await supabaseAdmin
    .from("bookings")
    .update({
      price,
      driver_id: assignedDriverId,
      status: confirmBooking ? "confirmed" : booking.status,
    })
    .eq("id", id)
    .select(
      "*, drivers(id, name, phone, vehicle_make, vehicle_model, vehicle_year, vehicle_color, license_plate)"
    )
    .single();

  if (updateError) {
    console.error("[SEND-QUOTE] Email sent but booking update failed:", updateError.message);
    return NextResponse.json({
      success: true,
      warning: "Quote email sent, but booking could not be updated.",
    });
  }

  return NextResponse.json({
    success: true,
    booking: updatedBooking,
  });
}
