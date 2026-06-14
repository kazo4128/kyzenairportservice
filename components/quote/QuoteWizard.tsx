"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Mail,
  Phone,
  User,
  Users,
  Luggage,
  Plus,
  X,
} from "lucide-react";
import AddressAutocomplete from "@/components/quote/AddressAutocomplete";
import QuoteMapPanel, { type TripEstimate } from "@/components/quote/QuoteMapPanel";
import VehicleSelector from "@/components/quote/VehicleSelector";
import { Input, Textarea } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import SectionHeader from "@/components/ui/SectionHeader";
import { computeRouteEstimateClient } from "@/lib/google-maps-client";
import { calculatePriceEstimate, formatPriceRange } from "@/lib/pricing";
import type { FormStatus } from "@/types";
import type { VehicleTypeId } from "@/lib/pricing-config";

const STEPS = [
  { id: 1, label: "Ride Details" },
  { id: 2, label: "Select Vehicle" },
  { id: 3, label: "Contact Info" },
] as const;

const passengerOptions = Array.from({ length: 14 }, (_, i) => i + 1);
const bagOptions = Array.from({ length: 11 }, (_, i) => i);
const MAX_ADDITIONAL_STOPS = 5;

export default function QuoteWizard() {
  const [step, setStep] = useState(1);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const [pickupAddress, setPickupAddress] = useState("");
  const [dropoffAddress, setDropoffAddress] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [passengers, setPassengers] = useState("1");
  const [additionalStops, setAdditionalStops] = useState<string[]>([]);
  const [vehicleType, setVehicleType] = useState<VehicleTypeId>("sedan");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bags, setBags] = useState("2");
  const [notes, setNotes] = useState("");
  const [trackBookingsOptIn, setTrackBookingsOptIn] = useState(false);

  const [estimate, setEstimate] = useState<TripEstimate | null>(null);
  const [estimateLoading, setEstimateLoading] = useState(false);
  const [estimateError, setEstimateError] = useState("");

  const today = new Date().toISOString().split("T")[0];
  const filledStops = additionalStops.filter((stop) => stop.trim().length >= 5);

  const updateStop = (index: number, value: string) => {
    setAdditionalStops((prev) =>
      prev.map((stop, i) => (i === index ? value : stop))
    );
  };

  const addStop = () => {
    if (additionalStops.length < MAX_ADDITIONAL_STOPS) {
      setAdditionalStops((prev) => [...prev, ""]);
    }
  };

  const removeStop = (index: number) => {
    setAdditionalStops((prev) => prev.filter((_, i) => i !== index));
  };

  const fetchEstimate = useCallback(async () => {
    if (
      pickupAddress.length < 5 ||
      dropoffAddress.length < 5 ||
      !date ||
      !time
    ) {
      setEstimate(null);
      return;
    }

    const hasPartialStop = additionalStops.some(
      (stop) => stop.trim().length > 0 && stop.trim().length < 5
    );
    if (hasPartialStop) {
      setEstimate(null);
      return;
    }

    setEstimateLoading(true);
    setEstimateError("");

    try {
      const stops = additionalStops.filter((stop) => stop.trim().length >= 5);
      const route = await computeRouteEstimateClient({
        pickupAddress,
        dropoffAddress,
        date,
        time,
        additionalStops: stops.length > 0 ? stops : undefined,
      });
      const pricing = calculatePriceEstimate(
        route.distanceMiles,
        step >= 2 ? vehicleType : "sedan"
      );

      setEstimate({
        distanceMiles: route.distanceMiles,
        durationMinutes: route.durationMinutes,
        durationMinMinutes: route.durationMinMinutes,
        durationMaxMinutes: route.durationMaxMinutes,
        encodedPolyline: route.encodedPolyline,
        pickupLat: route.pickupLat,
        pickupLng: route.pickupLng,
        dropoffLat: route.dropoffLat,
        dropoffLng: route.dropoffLng,
        priceLow: pricing.priceLow,
        priceHigh: pricing.priceHigh,
      });
    } catch (err) {
      setEstimate(null);
      setEstimateError(
        err instanceof Error ? err.message : "Could not estimate route"
      );
    } finally {
      setEstimateLoading(false);
    }
  }, [
    pickupAddress,
    dropoffAddress,
    date,
    time,
    vehicleType,
    step,
    additionalStops,
  ]);

  useEffect(() => {
    const timer = setTimeout(fetchEstimate, 600);
    return () => clearTimeout(timer);
  }, [fetchEstimate]);

  const validateStep1 = () => {
    if (!pickupAddress || !dropoffAddress || !date || !time) {
      setErrorMessage("Please complete all ride details.");
      return false;
    }
    const hasPartialStop = additionalStops.some(
      (stop) => stop.trim().length > 0 && stop.trim().length < 5
    );
    if (hasPartialStop) {
      setErrorMessage("Please complete all stop addresses.");
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (!passengers) {
      setErrorMessage("Please select number of passengers.");
      return false;
    }
    if (!name || name.length < 2) {
      setErrorMessage("Please enter your full name.");
      return false;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMessage("Please enter a valid email address.");
      return false;
    }
    if (!phone || phone.length < 10) {
      setErrorMessage("Please enter a valid phone number.");
      return false;
    }
    if (!bags) {
      setErrorMessage("Please select number of bags.");
      return false;
    }
    return true;
  };

  const handleNext = () => {
    setErrorMessage("");
    if (step === 1 && !validateStep1()) return;
    setStep((s) => Math.min(3, s + 1));
  };

  const handleBack = () => {
    setErrorMessage("");
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async () => {
    if (!validateStep3()) return;

    setStatus("loading");
    setErrorMessage("");

    try {
      const stopNotes =
        filledStops.length > 0
          ? `Additional stops:\n${filledStops
              .map((stop, index) => `${index + 1}. ${stop}`)
              .join("\n")}`
          : "";
      const extraNotes = [stopNotes, notes].filter(Boolean).join("\n\n");

      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          pickupAddress,
          dropoffAddress,
          date,
          time,
          passengers,
          bags,
          notes: extraNotes || undefined,
          vehicleType,
          distanceMiles: estimate?.distanceMiles,
          durationMinutes: estimate?.durationMinutes,
          estimatedPriceLow: estimate?.priceLow,
          estimatedPriceHigh: estimate?.priceHigh,
          trackBookingsOptIn,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Something went wrong");
      }
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    }
  };

  const resetForm = () => {
    setStatus("idle");
    setStep(1);
    setPickupAddress("");
    setDropoffAddress("");
    setDate("");
    setTime("");
    setPassengers("1");
    setAdditionalStops([]);
    setVehicleType("sedan");
    setName("");
    setEmail("");
    setPhone("");
    setBags("2");
    setNotes("");
    setTrackBookingsOptIn(false);
    setEstimate(null);
    setErrorMessage("");
  };

  return (
    <section
      id="quote"
      className="bg-obsidian py-24 lg:py-32 relative overflow-x-hidden"
      aria-label="Request a quote"
    >
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 50%, #c9a96e 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <SectionHeader
            eyebrow="Personalized Pricing"
            title="Request a Quote"
            subtitle="Share your itinerary below. See distance, travel time, and an estimated range — our team confirms your final rate."
          />
        </div>

        {status === "success" ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass border border-gold/10 p-12 text-center max-w-2xl mx-auto"
          >
            <CheckCircle2 className="h-12 w-12 text-gold mx-auto mb-4" />
            <h3 className="font-heading text-3xl text-cream mb-3">
              Request Received
            </h3>
            <p className="text-silver leading-relaxed mb-6">
              Thank you. Our team will review your trip details and contact you
              shortly with a confirmed quote.
            </p>
            <button
              onClick={resetForm}
              className="text-xs tracking-[0.15em] uppercase text-gold/70 hover:text-gold"
            >
              Submit Another Request
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
            <div className="glass border border-gold/10 p-6 sm:p-8 lg:p-10">
              <div className="flex items-center gap-2 mb-8">
                {STEPS.map((s, i) => (
                  <div key={s.id} className="flex items-center gap-2 flex-1">
                    <div
                      className={`flex items-center justify-center w-8 h-8 text-xs border ${
                        step >= s.id
                          ? "border-gold text-gold bg-gold/10"
                          : "border-silver-700/40 text-silver-600"
                      }`}
                    >
                      {step > s.id ? "✓" : s.id}
                    </div>
                    <span
                      className={`text-[10px] tracking-[0.12em] uppercase hidden sm:block ${
                        step === s.id ? "text-cream" : "text-silver-600"
                      }`}
                    >
                      {s.label}
                    </span>
                    {i < STEPS.length - 1 && (
                      <div className="flex-1 h-px bg-silver-700/30 mx-1" />
                    )}
                  </div>
                ))}
              </div>

              {errorMessage && (
                <div className="mb-4 flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                  <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                  {errorMessage}
                </div>
              )}

              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    className="space-y-5"
                  >
                    <AddressAutocomplete
                      id="pickup"
                      label="Pickup Location"
                      placeholder="Newark International Airport..."
                      value={pickupAddress}
                      onChange={setPickupAddress}
                      required
                    />
                    <AddressAutocomplete
                      id="dropoff"
                      label="Drop-off Location"
                      placeholder="Manhattan, NY..."
                      value={dropoffAddress}
                      onChange={setDropoffAddress}
                      required
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Date"
                        type="date"
                        min={today}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        leftIcon={<Calendar className="h-4 w-4" />}
                        required
                      />
                      <Input
                        label="Time"
                        type="time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        leftIcon={<Clock className="h-4 w-4" />}
                        required
                      />
                    </div>
                    <div className="border border-silver-700/25 bg-navy-900/30 p-4 space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm text-cream">Additional stops (optional)</p>
                        {additionalStops.length < MAX_ADDITIONAL_STOPS && (
                          <button
                            type="button"
                            onClick={addStop}
                            className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.1em] uppercase text-gold/80 hover:text-gold"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add stop
                          </button>
                        )}
                      </div>

                      {additionalStops.map((stop, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="flex-1 min-w-0">
                            <AddressAutocomplete
                              id={`additional-stop-${index}`}
                              label={`Stop ${index + 1}`}
                              placeholder="Mid-trip stop address..."
                              value={stop}
                              onChange={(value) => updateStop(index, value)}
                              required
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => removeStop(index)}
                            aria-label={`Remove stop ${index + 1}`}
                            className="mt-7 p-2 text-silver-500 hover:text-red-400 border border-silver-700/30 hover:border-red-400/40 transition-colors shrink-0"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}

                      {additionalStops.length > 0 && (
                        <p className="text-[11px] text-silver-500 flex items-start gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          Route estimate includes pickup →{" "}
                          {additionalStops.length === 1
                            ? "stop"
                            : `${additionalStops.length} stops`}{" "}
                          → drop-off.
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    className="relative z-10"
                  >
                    <VehicleSelector
                      selected={vehicleType}
                      onSelect={setVehicleType}
                    />
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        leftIcon={<User className="h-4 w-4" />}
                        required
                      />
                      <Input
                        label="Email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        leftIcon={<Mail className="h-4 w-4" />}
                        required
                      />
                    </div>
                    <Input
                      label="Phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      leftIcon={<Phone className="h-4 w-4" />}
                      required
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-medium tracking-[0.1em] uppercase text-silver-400">
                          Passengers
                        </label>
                        <div className="relative">
                          <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-silver-600" />
                          <select
                            value={passengers}
                            onChange={(e) => setPassengers(e.target.value)}
                            className="w-full bg-navy-800/60 border border-silver-700/30 text-cream pl-10 pr-4 py-3.5 text-sm focus:outline-none focus:border-gold/60 appearance-none"
                          >
                            {passengerOptions.map((n) => (
                              <option key={n} value={n} className="bg-navy-700">
                                {n} {n === 1 ? "Passenger" : "Passengers"}
                              </option>
                            ))}
                            <option value="15+">15+ (Large Group)</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-medium tracking-[0.1em] uppercase text-silver-400">
                          Number of Bags
                        </label>
                        <div className="relative">
                          <Luggage className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-silver-600" />
                          <select
                            value={bags}
                            onChange={(e) => setBags(e.target.value)}
                            className="w-full bg-navy-800/60 border border-silver-700/30 text-cream pl-10 pr-4 py-3.5 text-sm focus:outline-none focus:border-gold/60 appearance-none"
                          >
                            {bagOptions.map((n) => (
                              <option key={n} value={n} className="bg-navy-700">
                                {n} {n === 1 ? "Bag" : "Bags"}
                              </option>
                            ))}
                            <option value="10+">10+ Bags</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    <Textarea
                      label="Special Requests"
                      placeholder="Flight number, accessibility needs, vehicle preference..."
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />

                    {estimate && (
                      <div className="border border-gold/15 bg-navy-900/40 p-4 text-sm text-silver-400 space-y-1">
                        <p>
                          <span className="text-gold">Trip:</span>{" "}
                          {pickupAddress}
                          {filledStops.length > 0
                            ? filledStops.map((stop) => ` → ${stop}`).join("")
                            : ""}{" "}
                          → {dropoffAddress}
                        </p>
                        <p>
                          <span className="text-gold">Estimate:</span>{" "}
                          {estimate.priceLow != null &&
                            estimate.priceHigh != null &&
                            formatPriceRange(estimate.priceLow, estimate.priceHigh)}
                        </p>
                      </div>
                    )}

                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={trackBookingsOptIn}
                        onChange={(e) => setTrackBookingsOptIn(e.target.checked)}
                        className="mt-1 accent-gold"
                      />
                      <span className="text-xs text-silver-500 leading-relaxed group-hover:text-silver-400">
                        Yes, I&apos;d like to track my bookings via email
                        (optional). No password or account required.
                      </span>
                    </label>

                    <p className="text-[11px] text-silver-600">
                      No payment required. We will contact you with a firm price.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center justify-between gap-4 mt-8 pt-6 border-t border-silver-700/20">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex items-center gap-2 text-xs tracking-[0.12em] uppercase text-silver-500 hover:text-cream"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>
                ) : (
                  <span />
                )}

                {step < 3 ? (
                  <Button
                    type="button"
                    variant="gold"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2"
                  >
                    {step === 1 ? "Continue to Vehicle" : "Continue to Contact"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="gold"
                    isLoading={status === "loading"}
                    onClick={handleSubmit}
                    className="inline-flex items-center gap-2"
                  >
                    Request Quote
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            <div className="lg:sticky lg:top-24 h-fit">
              <QuoteMapPanel
                estimate={estimate}
                loading={estimateLoading}
                error={estimateError}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
