export type VehicleTypeId = "sedan" | "suv" | "sprinter";

export interface VehicleOption {
  id: VehicleTypeId;
  label: string;
  description: string;
  maxPassengers: number;
  maxBags: number;
  multiplier: number;
}

export const PRICING_CONFIG = {
  baseFare: 75,
  perMileRate: 2.5,
  minFare: 89,
  rangeLowMultiplier: 0.88,
  rangeHighMultiplier: 1.25,
  durationBufferPercent: 0.12,
} as const;

export const VEHICLE_OPTIONS: VehicleOption[] = [
  {
    id: "sedan",
    label: "Luxury Sedan",
    description: "Mercedes E-Class or similar",
    maxPassengers: 3,
    maxBags: 3,
    multiplier: 1.0,
  },
  {
    id: "suv",
    label: "Black SUV",
    description: "Cadillac Escalade or similar",
    maxPassengers: 6,
    maxBags: 6,
    multiplier: 1.32,
  },
  {
    id: "sprinter",
    label: "Sprinter Van",
    description: "Mercedes Sprinter or similar",
    maxPassengers: 14,
    maxBags: 14,
    multiplier: 1.75,
  },
];

export function getVehicleOption(id: VehicleTypeId) {
  return VEHICLE_OPTIONS.find((v) => v.id === id) ?? VEHICLE_OPTIONS[0];
}
