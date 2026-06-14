import type { BookingEmailSummary, QuoteDriverInfo } from "@/lib/email";

type BookingRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  pickup_address: string;
  dropoff_address: string;
  date: string;
  time: string;
  passengers: string;
  bags: string;
  notes?: string | null;
  price?: number | null;
  drivers?: {
    name: string;
    phone: string;
    vehicle_make: string;
    vehicle_model: string;
    vehicle_year?: string | null;
    vehicle_color?: string | null;
    license_plate?: string | null;
  } | null;
};

export function toDriverInfo(
  driver: NonNullable<BookingRow["drivers"]>
): QuoteDriverInfo {
  return {
    name: driver.name,
    phone: driver.phone,
    vehicleMake: driver.vehicle_make,
    vehicleModel: driver.vehicle_model,
    vehicleYear: driver.vehicle_year ?? undefined,
    vehicleColor: driver.vehicle_color ?? undefined,
    licensePlate: driver.license_plate ?? undefined,
  };
}

export function toBookingEmailSummary(
  booking: BookingRow,
  options?: { requirePrice?: boolean }
): BookingEmailSummary {
  const price = Number(booking.price ?? 0);
  if (options?.requirePrice !== false && (!booking.price || price <= 0)) {
    throw new Error("Booking price is required before sending customer emails.");
  }

  return {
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
    price: price > 0 ? price : 0,
    bookingRef: booking.id.slice(0, 8).toUpperCase(),
    driver: booking.drivers ? toDriverInfo(booking.drivers) : undefined,
  };
}
