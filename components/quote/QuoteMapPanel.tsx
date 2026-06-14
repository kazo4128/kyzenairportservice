"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, MapPin, Route } from "lucide-react";
import {
  decodePolyline,
  getGoogleMapsApiKey,
  loadGoogleMaps,
} from "@/lib/google-maps-client";
import {
  formatDuration,
  formatMiles,
  formatPriceRange,
} from "@/lib/pricing";

export interface TripEstimate {
  distanceMiles: number;
  durationMinutes: number;
  durationMinMinutes: number;
  durationMaxMinutes: number;
  encodedPolyline: string;
  pickupLat: number;
  pickupLng: number;
  dropoffLat: number;
  dropoffLng: number;
  priceLow?: number;
  priceHigh?: number;
}

interface QuoteMapPanelProps {
  estimate: TripEstimate | null;
  loading?: boolean;
  error?: string;
}

const DARK_MAP_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#0d1117" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8a9bb0" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0d1117" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1c2838" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#2a3a52" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#081018" }] },
  { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
];

export default function QuoteMapPanel({
  estimate,
  loading,
  error,
}: QuoteMapPanelProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const polylineRef = useRef<google.maps.Polyline | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const [mapError, setMapError] = useState("");

  useEffect(() => {
    if (!getGoogleMapsApiKey()) {
      setMapError("Google Maps API key is missing.");
      return;
    }

    const previousAuthFailure = (
      window as Window & { gm_authFailure?: () => void }
    ).gm_authFailure;

    (window as Window & { gm_authFailure?: () => void }).gm_authFailure =
      () => {
        setMapError(
          "Google Maps could not load. Check API key restrictions for localhost."
        );
        previousAuthFailure?.();
      };

    return () => {
      (window as Window & { gm_authFailure?: () => void }).gm_authFailure =
        previousAuthFailure;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !getGoogleMapsApiKey()) return;

    loadGoogleMaps()
      .then(async ({ maps }) => {
        if (!mapRef.current) return;

        await google.maps.importLibrary("geometry");

        if (!mapInstance.current) {
          mapInstance.current = new maps.Map(mapRef.current, {
            center: { lat: 40.7128, lng: -74.006 },
            zoom: 10,
            disableDefaultUI: true,
            zoomControl: true,
            styles: DARK_MAP_STYLE,
            gestureHandling: "cooperative",
          });
        }
      })
      .catch((err) => {
        console.error("[QuoteMapPanel]", err);
        setMapError("Map could not be loaded.");
      });
  }, []);

  useEffect(() => {
    const map = mapInstance.current;
    if (!map || !estimate) return;

    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    polylineRef.current?.setMap(null);

    const path = decodePolyline(estimate.encodedPolyline);
    const bounds = new google.maps.LatLngBounds();

    if (estimate.pickupLat && estimate.pickupLng) {
      const pickup = { lat: estimate.pickupLat, lng: estimate.pickupLng };
      bounds.extend(pickup);
      markersRef.current.push(
        new google.maps.Marker({
          map,
          position: pickup,
          label: "A",
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: "#c9a96e",
            fillOpacity: 1,
            strokeColor: "#080808",
            strokeWeight: 2,
          },
        })
      );
    }

    if (estimate.dropoffLat && estimate.dropoffLng) {
      const dropoff = { lat: estimate.dropoffLat, lng: estimate.dropoffLng };
      bounds.extend(dropoff);
      markersRef.current.push(
        new google.maps.Marker({
          map,
          position: dropoff,
          label: "B",
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: "#e8dcc8",
            fillOpacity: 1,
            strokeColor: "#080808",
            strokeWeight: 2,
          },
        })
      );
    }

    if (path.length > 0) {
      path.forEach((p) => bounds.extend(p));
      polylineRef.current = new google.maps.Polyline({
        path,
        geodesic: true,
        strokeColor: "#c9a96e",
        strokeOpacity: 0.9,
        strokeWeight: 4,
        map,
      });
    }

    if (!bounds.isEmpty()) {
      map.fitBounds(bounds, 48);
    }
  }, [estimate]);

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="relative min-h-[280px] lg:min-h-[360px] border border-gold/15 overflow-hidden bg-navy-900/80">
        <div ref={mapRef} className="absolute inset-0" />
        {(loading || !estimate) && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-obsidian/70 backdrop-blur-sm">
            <p className="text-sm text-silver-400 text-center px-6">
              {loading
                ? "Calculating route..."
                : "Enter pickup and drop-off to preview your route"}
            </p>
          </div>
        )}
        {(error || mapError) && (
          <div className="absolute bottom-3 left-3 right-3 bg-red-500/10 border border-red-500/30 text-red-300 text-xs px-3 py-2">
            {error || mapError}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="border border-gold/15 bg-navy-900/50 p-4">
          <div className="flex items-center gap-2 text-gold/70 mb-1">
            <Route className="h-3.5 w-3.5" />
            <span className="text-[10px] tracking-[0.15em] uppercase">Distance</span>
          </div>
          <p className="font-heading text-2xl text-cream">
            {estimate ? formatMiles(estimate.distanceMiles) : "—"}
          </p>
        </div>
        <div className="border border-gold/15 bg-navy-900/50 p-4">
          <div className="flex items-center gap-2 text-gold/70 mb-1">
            <Clock className="h-3.5 w-3.5" />
            <span className="text-[10px] tracking-[0.15em] uppercase">Est. Travel Time</span>
          </div>
          <p className="font-heading text-2xl text-cream">
            {estimate ? formatDuration(estimate.durationMinutes) : "—"}
          </p>
          {estimate && (
            <p className="text-[11px] text-silver-500 mt-1">
              Best: {formatDuration(estimate.durationMinMinutes)} · Worst:{" "}
              {formatDuration(estimate.durationMaxMinutes)}
            </p>
          )}
        </div>
      </div>

      {estimate?.priceLow != null && estimate.priceHigh != null && (
        <div className="border border-gold/25 bg-navy-900/60 p-4">
          <div className="flex items-center gap-2 text-gold mb-1">
            <MapPin className="h-3.5 w-3.5" />
            <span className="text-[10px] tracking-[0.15em] uppercase">
              Estimated Range
            </span>
          </div>
          <p className="font-heading text-2xl text-gold">
            {formatPriceRange(estimate.priceLow, estimate.priceHigh)}
          </p>
          <p className="text-[11px] text-silver-500 mt-2 leading-relaxed">
            Estimated range only. Tolls and wait time may apply. Final price
            confirmed by our team — no surge pricing.
          </p>
        </div>
      )}
    </div>
  );
}
