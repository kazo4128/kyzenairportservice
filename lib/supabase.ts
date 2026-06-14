import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface Booking {
  id: string;
  created_at: string;
  status: BookingStatus;
  name: string;
  email: string;
  phone: string;
  pickup_address: string;
  dropoff_address: string;
  date: string;
  time: string;
  passengers: string;
  bags: string;
  notes?: string;
  driver_id?: string;
  price?: number;
  admin_notes?: string;
  vehicle_type?: string;
  distance_miles?: number;
  duration_minutes?: number;
  estimated_price_low?: number;
  estimated_price_high?: number;
  track_bookings_opt_in?: boolean;
  drivers?: Driver;
}

export interface Driver {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  email?: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year?: string;
  vehicle_color?: string;
  license_plate?: string;
  status: "active" | "inactive";
}

let adminClient: SupabaseClient | null = null;

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    return null;
  }

  return { url, serviceKey };
}

export function isSupabaseConfigured() {
  return getSupabaseConfig() !== null;
}

export function getSupabaseAdmin() {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error("Supabase is not configured.");
  }

  if (!adminClient) {
    adminClient = createClient(config.url, config.serviceKey);
  }

  return adminClient;
}

/** @deprecated Use getSupabaseAdmin() — kept for existing imports */
export const supabaseAdmin = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const client = getSupabaseAdmin();
    const value = client[prop as keyof SupabaseClient];
    return typeof value === "function" ? value.bind(client) : value;
  },
});
