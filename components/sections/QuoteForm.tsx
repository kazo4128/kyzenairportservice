"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  AlertTriangle,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Users,
  Luggage,
  FileText,
} from "lucide-react";
import { Input, Textarea } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import SectionHeader from "@/components/ui/SectionHeader";
import type { FormStatus } from "@/types";

const quoteSchema = z.object({
  name: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .min(10, "Please enter a valid phone number")
    .regex(/^[\d\s\-\+\(\)]+$/, "Please enter a valid phone number"),
  pickupAddress: z.string().min(5, "Please enter a pickup address"),
  dropoffAddress: z.string().min(5, "Please enter a drop-off address"),
  date: z.string().min(1, "Please select a date"),
  time: z.string().min(1, "Please select a time"),
  passengers: z
    .string()
    .min(1, "Please select number of passengers")
    .refine((v) => parseInt(v) >= 1 && parseInt(v) <= 50, {
      message: "Passengers must be between 1 and 50",
    }),
  bags: z
    .string()
    .min(1, "Please enter number of bags")
    .refine((v) => parseInt(v) >= 0 && parseInt(v) <= 20, {
      message: "Bags must be between 0 and 20",
    }),
  notes: z.string().max(1000, "Notes must be under 1000 characters").optional(),
});

type QuoteFormValues = z.infer<typeof quoteSchema>;

const passengerOptions = Array.from({ length: 14 }, (_, i) => i + 1);
const bagOptions = Array.from({ length: 11 }, (_, i) => i);

export default function QuoteForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
  });

  const today = new Date().toISOString().split("T")[0];

  const onSubmit = async (data: QuoteFormValues) => {
    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Something went wrong");
      }

      setStatus("success");
      reset();
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred. Please try again."
      );
    }
  };

  return (
    <section
      id="quote"
      className="bg-obsidian py-24 lg:py-32 relative overflow-hidden"
      aria-label="Request a quote"
    >
      {/* Background decoration */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 50%, #c9a96e 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent"
        aria-hidden="true"
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14">
          <SectionHeader
            eyebrow="Request a Quote"
            title="Plan Your Journey"
            subtitle="Complete the form below and our team will prepare a personalized quote and reach out shortly."
          />
        </div>

        <div className="glass border border-gold/10 p-8 sm:p-10 lg:p-12 relative">
          {/* Corner accents */}
          <div
            className="absolute top-0 left-0 w-16 h-16 border-t border-l border-gold/30"
            aria-hidden="true"
          />
          <div
            className="absolute top-0 right-0 w-16 h-16 border-t border-r border-gold/30"
            aria-hidden="true"
          />
          <div
            className="absolute bottom-0 left-0 w-16 h-16 border-b border-l border-gold/30"
            aria-hidden="true"
          />
          <div
            className="absolute bottom-0 right-0 w-16 h-16 border-b border-r border-gold/30"
            aria-hidden="true"
          />

          <AnimatePresence mode="wait">
            {status === "success" ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center justify-center py-16 text-center gap-6"
                role="status"
                aria-live="polite"
              >
                <div className="relative">
                  <div className="w-20 h-20 border border-gold/30 flex items-center justify-center">
                    <CheckCircle2 className="h-10 w-10 text-gold" />
                  </div>
                  <motion.div
                    className="absolute -inset-2 border border-gold/15"
                    animate={{ scale: [1, 1.15, 1], opacity: [1, 0, 1] }}
                    transition={{ repeat: Infinity, duration: 2.5 }}
                  />
                </div>
                <div className="max-w-md">
                  <h3 className="font-heading text-3xl font-light text-cream mb-3">
                    Request Received
                  </h3>
                  <p className="text-silver leading-relaxed">
                    Thank you for your request. Our team has received your
                    information and will contact you shortly with a personalized
                    quote.
                  </p>
                </div>
                <button
                  onClick={() => setStatus("idle")}
                  className="text-xs tracking-[0.15em] uppercase text-gold/70 hover:text-gold transition-colors duration-200 mt-2"
                >
                  Submit Another Request
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                aria-label="Quote request form"
              >
                {/* Error banner */}
                <AnimatePresence>
                  {status === "error" && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="mb-6 flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 text-red-400"
                      role="alert"
                      aria-live="assertive"
                    >
                      <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                      <p className="text-sm">{errorMessage}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Row 1: Name + Email */}
                  <Input
                    label="Full Name"
                    placeholder="John Smith"
                    required
                    leftIcon={<User className="h-4 w-4" />}
                    error={errors.name?.message}
                    {...register("name")}
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="john@example.com"
                    required
                    leftIcon={<Mail className="h-4 w-4" />}
                    error={errors.email?.message}
                    {...register("email")}
                  />

                  {/* Row 2: Phone (full width) */}
                  <div className="md:col-span-2">
                    <Input
                      label="Phone Number"
                      type="tel"
                      placeholder="(555) 000-0000"
                      required
                      leftIcon={<Phone className="h-4 w-4" />}
                      error={errors.phone?.message}
                      {...register("phone")}
                    />
                  </div>

                  {/* Row 3: Pickup + Dropoff */}
                  <Input
                    label="Pickup Address"
                    placeholder="123 Main St, Newark, NJ"
                    required
                    leftIcon={<MapPin className="h-4 w-4" />}
                    error={errors.pickupAddress?.message}
                    {...register("pickupAddress")}
                  />
                  <Input
                    label="Drop-off Address"
                    placeholder="JFK International Airport, NY"
                    required
                    leftIcon={<MapPin className="h-4 w-4" />}
                    error={errors.dropoffAddress?.message}
                    {...register("dropoffAddress")}
                  />

                  {/* Row 4: Date + Time */}
                  <Input
                    label="Date"
                    type="date"
                    required
                    min={today}
                    leftIcon={<Calendar className="h-4 w-4" />}
                    error={errors.date?.message}
                    {...register("date")}
                  />
                  <Input
                    label="Time"
                    type="time"
                    required
                    leftIcon={<Clock className="h-4 w-4" />}
                    error={errors.time?.message}
                    {...register("time")}
                  />

                  {/* Row 5: Passengers + Bags */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="passengers"
                      className="text-xs font-medium tracking-[0.1em] uppercase text-silver-400"
                    >
                      Number of Passengers (PAX)
                      <span className="text-gold ml-1" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-silver-600 pointer-events-none">
                        <Users className="h-4 w-4" />
                      </span>
                      <select
                        id="passengers"
                        className="w-full bg-navy-800/60 border border-silver-700/30 text-cream pl-10 pr-4 py-3.5 text-sm transition-all duration-200 focus:outline-none focus:border-gold/60 hover:border-silver-700/50 rounded-none appearance-none cursor-pointer"
                        aria-invalid={!!errors.passengers}
                        {...register("passengers")}
                      >
                        <option value="" disabled>
                          Select passengers
                        </option>
                        {passengerOptions.map((n) => (
                          <option key={n} value={n} className="bg-navy-700">
                            {n} {n === 1 ? "Passenger" : "Passengers"}
                          </option>
                        ))}
                        <option value="15+" className="bg-navy-700">
                          15+ (Large Group)
                        </option>
                      </select>
                    </div>
                    {errors.passengers && (
                      <p className="text-xs text-red-400 flex items-center gap-1.5">
                        {errors.passengers.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="bags"
                      className="text-xs font-medium tracking-[0.1em] uppercase text-silver-400"
                    >
                      Number of Bags
                      <span className="text-gold ml-1" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-silver-600 pointer-events-none">
                        <Luggage className="h-4 w-4" />
                      </span>
                      <select
                        id="bags"
                        className="w-full bg-navy-800/60 border border-silver-700/30 text-cream pl-10 pr-4 py-3.5 text-sm transition-all duration-200 focus:outline-none focus:border-gold/60 hover:border-silver-700/50 rounded-none appearance-none cursor-pointer"
                        aria-invalid={!!errors.bags}
                        {...register("bags")}
                      >
                        <option value="" disabled>
                          Select bags
                        </option>
                        {bagOptions.map((n) => (
                          <option key={n} value={n} className="bg-navy-700">
                            {n} {n === 1 ? "Bag" : "Bags"}
                          </option>
                        ))}
                        <option value="10+" className="bg-navy-700">
                          10+ Bags
                        </option>
                      </select>
                    </div>
                    {errors.bags && (
                      <p className="text-xs text-red-400 flex items-center gap-1.5">
                        {errors.bags.message}
                      </p>
                    )}
                  </div>

                  {/* Row 6: Notes */}
                  <div className="md:col-span-2">
                    <Textarea
                      label="Additional Notes"
                      placeholder="Flight number, special requests, accessibility needs, or any other details..."
                      rows={4}
                      hint="Optional — include your flight number for airport pickups"
                      error={errors.notes?.message}
                      {...register("notes")}
                    />
                  </div>
                </div>

                {/* Privacy note + Submit */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-8 pt-8 border-t border-silver-700/20">
                  <p className="text-xs text-silver-600 flex items-start gap-1.5 max-w-sm">
                    <FileText className="h-3.5 w-3.5 mt-0.5 shrink-0 text-gold/50" />
                    Your information is encrypted and never shared with third
                    parties.
                  </p>
                  <Button
                    type="submit"
                    variant="gold"
                    size="lg"
                    isLoading={status === "loading"}
                    className="shrink-0"
                  >
                    {status === "loading" ? "Sending..." : "Submit Quote Request"}
                  </Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
