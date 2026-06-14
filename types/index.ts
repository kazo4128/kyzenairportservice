import type { VehicleTypeId } from "@/lib/pricing-config";

export interface QuoteFormData {
  name: string;
  email: string;
  phone: string;
  pickupAddress: string;
  dropoffAddress: string;
  date: string;
  time: string;
  passengers: string;
  bags: string;
  notes?: string;
  vehicleType?: VehicleTypeId;
  distanceMiles?: number;
  durationMinutes?: number;
  estimatedPriceLow?: number;
  estimatedPriceHigh?: number;
  trackBookingsOptIn?: boolean;
}

export type FormStatus = "idle" | "loading" | "success" | "error";
