import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { computeRouteEstimate, isGoogleMapsConfigured } from "@/lib/google-maps";
import { calculatePriceEstimate } from "@/lib/pricing";
import { getVehicleOption, type VehicleTypeId } from "@/lib/pricing-config";

const estimateSchema = z.object({
  pickupAddress: z.string().min(5),
  dropoffAddress: z.string().min(5),
  date: z.string().min(1),
  time: z.string().min(1),
  vehicleType: z.enum(["sedan", "suv", "sprinter"]).optional(),
});

export async function POST(request: NextRequest) {
  try {
    if (!isGoogleMapsConfigured()) {
      return NextResponse.json(
        { success: false, message: "Route estimation is not available." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = estimateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid estimate request." },
        { status: 400 }
      );
    }

    const { pickupAddress, dropoffAddress, date, time, vehicleType } =
      parsed.data;

    const route = await computeRouteEstimate({
      pickupAddress,
      dropoffAddress,
      date,
      time,
    });

    const vehicle = getVehicleOption((vehicleType ?? "sedan") as VehicleTypeId);
    const pricing = calculatePriceEstimate(route.distanceMiles, vehicle.id);

    return NextResponse.json({
      success: true,
      distanceMiles: route.distanceMiles,
      durationMinutes: route.durationMinutes,
      durationMinMinutes: route.durationMinMinutes,
      durationMaxMinutes: route.durationMaxMinutes,
      encodedPolyline: route.encodedPolyline,
      pickupLat: route.pickupLat,
      pickupLng: route.pickupLng,
      dropoffLat: route.dropoffLat,
      dropoffLng: route.dropoffLng,
      vehicleType: vehicle.id,
      priceLow: pricing.priceLow,
      priceHigh: pricing.priceHigh,
      priceMidpoint: pricing.midpoint,
    });
  } catch (error) {
    console.error("[API/QUOTE/ESTIMATE]", error);
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Could not estimate this route.",
      },
      { status: 500 }
    );
  }
}
