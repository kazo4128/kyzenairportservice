"use client";

import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import { PRICING_CONFIG } from "@/lib/pricing-config";
import type { RouteEstimateInput, RouteEstimateResult } from "@/lib/google-maps";

let loaderReady = false;

export function getGoogleMapsApiKey() {
  return process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
}

export async function loadGoogleMaps() {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    throw new Error("Google Maps API key is not configured.");
  }

  if (!loaderReady) {
    setOptions({ key: apiKey, v: "weekly" });
    loaderReady = true;
  }

  const maps = await importLibrary("maps");
  const places = (await importLibrary("places")) as google.maps.PlacesLibrary;
  const geometry = await importLibrary("geometry");
  return { maps, places, geometry, google: globalThis.google };
}

function parseDepartureTime(date: string, time: string) {
  const departure = new Date(`${date}T${time}`);
  if (Number.isNaN(departure.getTime())) {
    return new Date(Date.now() + 60 * 60 * 1000);
  }
  if (departure.getTime() < Date.now()) {
    return new Date(Date.now() + 60 * 60 * 1000);
  }
  return departure;
}

export async function computeRouteEstimateClient(
  input: RouteEstimateInput
): Promise<RouteEstimateResult> {
  await loadGoogleMaps();
  const routesLib = (await importLibrary(
    "routes"
  )) as google.maps.RoutesLibrary;

  const { routes } = await routesLib.Route.computeRoutes({
    origin: input.pickupAddress,
    destination: input.dropoffAddress,
    travelMode: routesLib.TravelMode.DRIVING,
    routingPreference: routesLib.RoutingPreference.TRAFFIC_AWARE,
    departureTime: parseDepartureTime(input.date, input.time),
    computeAlternativeRoutes: false,
    ...(input.additionalStops?.length
      ? {
          intermediates: input.additionalStops.map((location) => ({ location })),
        }
      : {}),
    fields: ["distanceMeters", "durationMillis", "legs", "path"],
  });

  const route = routes?.[0];
  if (!route) {
    throw new Error("No route found between these addresses.");
  }

  const durationMinutes = Math.max(
    1,
    Math.round((route.durationMillis ?? 0) / 60000)
  );
  const buffer = Math.max(
    5,
    Math.round(durationMinutes * PRICING_CONFIG.durationBufferPercent)
  );

  const legs = route.legs ?? [];
  const start = legs[0]?.startLocation;
  const end = legs[legs.length - 1]?.endLocation ?? legs[0]?.endLocation;

  const pathPoints =
    route.path?.map((point) => ({
      lat: point.lat,
      lng: point.lng,
    })) ?? [];

  let encodedPolyline = "";
  if (pathPoints.length > 0 && globalThis.google?.maps?.geometry?.encoding) {
    encodedPolyline = google.maps.geometry.encoding.encodePath(pathPoints);
  }

  const startLat = start?.lat ?? pathPoints[0]?.lat ?? 0;
  const startLng = start?.lng ?? pathPoints[0]?.lng ?? 0;
  const endLat = end?.lat ?? pathPoints[pathPoints.length - 1]?.lat ?? 0;
  const endLng = end?.lng ?? pathPoints[pathPoints.length - 1]?.lng ?? 0;

  return {
    distanceMiles:
      Math.round(((route.distanceMeters ?? 0) / 1609.344) * 10) / 10,
    durationMinutes,
    durationMinMinutes: Math.max(1, durationMinutes - buffer),
    durationMaxMinutes: durationMinutes + buffer,
    encodedPolyline,
    pickupLat: startLat,
    pickupLng: startLng,
    dropoffLat: endLat,
    dropoffLng: endLng,
  };
}

export function decodePolyline(encoded: string): google.maps.LatLngLiteral[] {
  if (!encoded || !globalThis.google?.maps?.geometry?.encoding) {
    return [];
  }
  return google.maps.geometry.encoding.decodePath(encoded).map((p) => ({
    lat: p.lat(),
    lng: p.lng(),
  }));
}
