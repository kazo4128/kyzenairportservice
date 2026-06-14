import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  buildCompanyQuoteEmail,
  buildCustomerConfirmationEmail,
  buildContactMessageEmail,
} from "@/lib/email";
import {
  COMPANY_EMAIL,
  FROM_EMAIL,
  getResendClient,
  sendEmail,
} from "@/lib/resend";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";

const quoteSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  pickupAddress: z.string().min(5),
  dropoffAddress: z.string().min(5),
  date: z.string().min(1),
  time: z.string().min(1),
  passengers: z.string().min(1),
  bags: z.string().min(1),
  notes: z.string().optional(),
  vehicleType: z.enum(["sedan", "suv", "sprinter"]).optional(),
  distanceMiles: z.number().optional(),
  durationMinutes: z.number().optional(),
  estimatedPriceLow: z.number().optional(),
  estimatedPriceHigh: z.number().optional(),
  trackBookingsOptIn: z.boolean().optional(),
  type: z.literal("quote").optional(),
});

const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  message: z.string().min(10),
  type: z.literal("contact"),
});

function emailUnavailableResponse() {
  return NextResponse.json(
    {
      success: false,
      message:
        "Email service is temporarily unavailable. Please try again later or call us directly.",
    },
    { status: 503 }
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const isContact = body.type === "contact";

    if (isContact) {
      const parsed = contactSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, message: "Invalid form data." },
          { status: 400 }
        );
      }

      const data = parsed.data;

      if (!process.env.RESEND_API_KEY) {
        return emailUnavailableResponse();
      }

      const resend = getResendClient();
      await sendEmail(
        resend,
        {
          from: FROM_EMAIL,
          to: [COMPANY_EMAIL],
          subject: `New Contact Message — ${data.name}`,
          html: buildContactMessageEmail(data),
          replyTo: data.email,
        },
        "contact notification"
      );

      return NextResponse.json({ success: true });
    }

    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid form data. Please check all fields." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (isSupabaseConfigured()) {
      const { error: dbError } = await supabaseAdmin.from("bookings").insert({
        status: "pending",
        name: data.name,
        email: data.email,
        phone: data.phone,
        pickup_address: data.pickupAddress,
        dropoff_address: data.dropoffAddress,
        date: data.date,
        time: data.time,
        passengers: data.passengers,
        bags: data.bags,
        notes: data.notes || null,
        vehicle_type: data.vehicleType || null,
        distance_miles: data.distanceMiles ?? null,
        duration_minutes: data.durationMinutes ?? null,
        estimated_price_low: data.estimatedPriceLow ?? null,
        estimated_price_high: data.estimatedPriceHigh ?? null,
        track_bookings_opt_in: data.trackBookingsOptIn ?? false,
      });

      if (dbError) {
        console.error("[SUPABASE] Failed to save booking:", dbError.message);
      }
    }

    if (!process.env.RESEND_API_KEY) {
      return emailUnavailableResponse();
    }

    const resend = getResendClient();

    const emailResults = await Promise.allSettled([
      sendEmail(
        resend,
        {
          from: FROM_EMAIL,
          to: [COMPANY_EMAIL],
          subject: `New Quote Request — ${data.name} · ${data.date}`,
          html: buildCompanyQuoteEmail(data),
          replyTo: data.email,
        },
        "company quote notification"
      ),
      sendEmail(
        resend,
        {
          from: FROM_EMAIL,
          to: [data.email],
          subject: "Your Quote Request — Kyzen Airport Service",
          html: buildCustomerConfirmationEmail(data),
          replyTo: COMPANY_EMAIL,
        },
        "customer confirmation"
      ),
    ]);

    const failures = emailResults.filter((r) => r.status === "rejected");
    if (failures.length === emailResults.length) {
      const message =
        failures[0].status === "rejected"
          ? failures[0].reason instanceof Error
            ? failures[0].reason.message
            : "Failed to send emails. Please try again."
          : "Failed to send emails. Please try again.";
      throw new Error(message);
    }

    if (failures.length > 0) {
      console.warn(
        "[RESEND] Some quote emails failed; booking was still saved."
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API/QUOTE] Error:", error);
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred.",
      },
      { status: 500 }
    );
  }
}
