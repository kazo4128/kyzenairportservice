import { PRICING_CONFIG } from "@/lib/pricing-config";

const ROUTES_URL = "https://routes.googleapis.com/directions/v2:computeRoutes";

export interface RouteEstimateInput {
  pickupAddress: string;
  dropoffAddress: string;
  date: string;
  time: string;
  additionalStops?: string[];
}

export interface RouteEstimateResult {
  distanceMiles: number;
  durationMinutes: number;
  durationMinMinutes: number;
  durationMaxMinutes: number;
  encodedPolyline: string;
  pickupLat: number;
  pickupLng: number;
  dropoffLat: number;
  dropoffLng: number;
}

function getMapsServerKey() {
  return (
    process.env.GOOGLE_MAPS_SERVER_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  );
}

function parseDepartureTime(date: string, time: string) {
  const departure = new Date(`${date}T${time}`);
  if (Number.isNaN(departure.getTime())) {
    return new Date().toISOString();
  }
  if (departure.getTime() < Date.now()) {
    return new Date(Date.now() + 60 * 60 * 1000).toISOString();
  }
  return departure.toISOString();
}

function durationToMinutes(duration?: string | null) {
  if (!duration) return 0;
  const match = duration.match(/(\d+)s/);
  if (!match) return 0;
  return Math.max(1, Math.round(parseInt(match[1], 10) / 60));
}

export function isGoogleMapsConfigured() {
  return Boolean(getMapsServerKey());
}

export async function computeRouteEstimate(
  input: RouteEstimateInput
): Promise<RouteEstimateResult> {
  const apiKey = getMapsServerKey();
  if (!apiKey) {
    throw new Error("Google Maps is not configured.");
  }

  const response = await fetch(ROUTES_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask":
        "routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline,routes.legs",
    },
    body: JSON.stringify({
      origin: { address: input.pickupAddress },
      destination: { address: input.dropoffAddress },
      travelMode: "DRIVE",
      routingPreference: "TRAFFIC_AWARE",
      departureTime: parseDepartureTime(input.date, input.time),
      units: "IMPERIAL",
      computeAlternativeRoutes: false,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    console.error("[ROUTES API]", response.status, detail);
    throw new Error("Could not calculate route. Please check your addresses.");
  }

  const data = await response.json();
  const route = data.routes?.[0];
  if (!route) {
    throw new Error("No route found between these addresses.");
  }

  const distanceMiles = (route.distanceMeters ?? 0) / 1609.344;
  const durationMinutes = durationToMinutes(route.duration);
  const buffer = Math.max(
    5,
    Math.round(durationMinutes * PRICING_CONFIG.durationBufferPercent)
  );

  const leg = route.legs?.[0];
  const start = leg?.startLocation?.latLng;
  const end = leg?.endLocation?.latLng;

  return {
    distanceMiles: Math.round(distanceMiles * 10) / 10,
    durationMinutes,
    durationMinMinutes: Math.max(1, durationMinutes - buffer),
    durationMaxMinutes: durationMinutes + buffer,
    encodedPolyline: route.polyline?.encodedPolyline ?? "",
    pickupLat: start?.latitude ?? 0,
    pickupLng: start?.longitude ?? 0,
    dropoffLat: end?.latitude ?? 0,
    dropoffLng: end?.longitude ?? 0,
  };
}
