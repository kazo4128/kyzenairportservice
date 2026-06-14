"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  Calendar, Clock, MapPin, Users, Luggage, Phone, Mail,
  CheckCircle2, Loader2, AlertCircle, Car,
} from "lucide-react";

type ConfirmBooking = {
  ref: string;
  status: string;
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
  price?: number;
  driver?: {
    name: string;
    phone: string;
    vehicle: string;
    license_plate?: string;
  } | null;
};

function ConfirmBookingContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [booking, setBooking] = useState<ConfirmBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [alreadyConfirmed, setAlreadyConfirmed] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("Invalid confirmation link.");
      setLoading(false);
      return;
    }

    fetch(`/api/booking/confirm?token=${encodeURIComponent(token)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Invalid link");
        setBooking(data.booking);
        if (data.booking.status === "confirmed") {
          setAlreadyConfirmed(true);
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Unable to load booking.");
      })
      .finally(() => setLoading(false));
  }, [token]);

  const handleConfirm = async () => {
    setConfirming(true);
    setError("");

    try {
      const res = await fetch("/api/booking/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Confirmation failed");

      setSuccess(true);
      setAlreadyConfirmed(data.alreadyConfirmed || true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Confirmation failed.");
    } finally {
      setConfirming(false);
    }
  };

  const formattedPrice =
    booking?.price != null
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(booking.price)
      : null;

  return (
    <div className="min-h-screen bg-obsidian text-cream">
      <div className="max-w-2xl mx-auto px-4 py-10 sm:py-14">
        <div className="text-center mb-8">
          <Image
            src="/kyzen-email-logo.png"
            alt="Kyzen Airport Service"
            width={320}
            height={80}
            className="mx-auto h-auto w-full max-w-[320px]"
            priority
          />
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 text-silver py-20">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading your booking...
          </div>
        )}

        {!loading && error && !booking && (
          <div className="bg-navy border border-red-500/30 p-6 text-center">
            <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-3" />
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {!loading && booking && (
          <div className="flex flex-col gap-6">
            <div className="text-center">
              <p className="text-xs tracking-[0.2em] uppercase text-gold mb-2">
                Booking Confirmation
              </p>
              <h1 className="font-heading text-3xl font-light">
                Hello, {booking.name.split(" ")[0]}
              </h1>
              <p className="text-silver text-sm mt-2">
                Ref. {booking.ref} — please review everything before confirming.
              </p>
            </div>

            {(success || alreadyConfirmed) && (
              <div className="bg-navy border border-green-500/30 p-5 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-cream font-medium">Booking Confirmed</p>
                  <p className="text-silver text-sm mt-1">
                    {success
                      ? "Thank you. Your invoice has been sent to your email."
                      : "This booking was already confirmed."}
                  </p>
                </div>
              </div>
            )}

            {formattedPrice && (
              <div className="bg-navy border border-gold/30 p-6 text-center">
                <p className="text-xs tracking-[0.15em] uppercase text-gold mb-2">
                  Total Quoted Price
                </p>
                <p className="font-heading text-4xl text-cream">{formattedPrice}</p>
              </div>
            )}

            <Section title="Your Information">
              <InfoRow icon={Mail} label="Email" value={booking.email} />
              <InfoRow icon={Phone} label="Phone" value={booking.phone} />
            </Section>

            <Section title="Trip Details">
              <InfoRow icon={MapPin} label="Pickup" value={booking.pickup_address} />
              <InfoRow icon={MapPin} label="Drop-off" value={booking.dropoff_address} />
              <InfoRow icon={Calendar} label="Date" value={booking.date} />
              <InfoRow icon={Clock} label="Time" value={booking.time} />
              <InfoRow icon={Users} label="Passengers" value={`${booking.passengers} PAX`} />
              <InfoRow icon={Luggage} label="Bags" value={`${booking.bags} bag(s)`} />
              {booking.notes && (
                <InfoRow icon={MapPin} label="Your Notes" value={booking.notes} />
              )}
            </Section>

            {booking.driver && (
              <Section title="Your Chauffeur">
                <InfoRow icon={Car} label="Driver" value={booking.driver.name} />
                <InfoRow icon={Phone} label="Driver Phone" value={booking.driver.phone} />
                <InfoRow icon={Car} label="Vehicle" value={booking.driver.vehicle} />
                {booking.driver.license_plate && (
                  <InfoRow icon={Car} label="License Plate" value={booking.driver.license_plate} />
                )}
              </Section>
            )}

            {error && booking && (
              <p className="text-sm text-red-400 text-center">{error}</p>
            )}

            {!success && !alreadyConfirmed && (
              <button
                onClick={handleConfirm}
                disabled={confirming || !booking.price}
                className="w-full bg-gold text-obsidian font-semibold text-sm tracking-[0.12em] uppercase py-4 hover:bg-gold-400 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {confirming ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Confirming...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Confirm Booking &amp; Receive Invoice
                  </>
                )}
              </button>
            )}

            <p className="text-center text-silver text-xs">
              Questions? Call{" "}
              <a href="tel:8622714341" className="text-gold hover:underline">
                (862) 271-4341
              </a>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ConfirmBookingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-obsidian flex items-center justify-center text-silver gap-2">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading...
        </div>
      }
    >
      <ConfirmBookingContent />
    </Suspense>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-navy border border-silver-700/20 p-5">
      <h2 className="text-xs tracking-[0.15em] uppercase text-gold font-medium mb-4">
        {title}
      </h2>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 text-gold/60 mt-0.5 shrink-0" />
      <div>
        <p className="text-[11px] text-silver-600 uppercase tracking-wider">{label}</p>
        <p className="text-sm text-cream">{value}</p>
      </div>
    </div>
  );
}
