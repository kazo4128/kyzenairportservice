import {
  getVehicleOption,
  PRICING_CONFIG,
  type VehicleTypeId,
} from "@/lib/pricing-config";

export interface PriceEstimate {
  priceLow: number;
  priceHigh: number;
  midpoint: number;
}

export function calculatePriceEstimate(
  distanceMiles: number,
  vehicleType: VehicleTypeId
): PriceEstimate {
  const vehicle = getVehicleOption(vehicleType);
  const raw =
    PRICING_CONFIG.baseFare +
    distanceMiles * PRICING_CONFIG.perMileRate * vehicle.multiplier;

  const midpoint = Math.max(PRICING_CONFIG.minFare, raw);
  const priceLow = Math.round(
    Math.max(PRICING_CONFIG.minFare, midpoint * PRICING_CONFIG.rangeLowMultiplier)
  );
  const priceHigh = Math.round(
    Math.max(PRICING_CONFIG.minFare, midpoint * PRICING_CONFIG.rangeHighMultiplier)
  );

  return {
    priceLow,
    priceHigh,
    midpoint: Math.round(midpoint),
  };
}

export function formatPriceRange(low: number, high: number) {
  const fmt = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
  return `${fmt.format(low)} – ${fmt.format(high)}`;
}

export function formatMiles(miles: number) {
  return `${miles.toFixed(1)} mi`;
}

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} hr ${m} min` : `${h} hr`;
}
