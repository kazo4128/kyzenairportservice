"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Send,
} from "lucide-react";
import { Input, Textarea } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import SectionHeader from "@/components/ui/SectionHeader";
import type { FormStatus } from "@/types";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().optional(),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message must be under 2000 characters"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const contactDetails = [
  {
    icon: Phone,
    label: "Phone",
    value: "(862) 271-4341",
    href: "tel:8622714341",
    sub: "Available 24/7",
  },
  {
    icon: Mail,
    label: "Email",
    value: "info@kyzenairportservice.com",
    href: "mailto:info@kyzenairportservice.com",
    sub: "We reply within 2 hours",
  },
  {
    icon: MapPin,
    label: "Service Area",
    value: "New Jersey & New York",
    href: null,
    sub: "Metropolitan Area",
  },
  {
    icon: Clock,
    label: "Hours",
    value: "24 Hours / 7 Days",
    href: null,
    sub: "Always available for you",
  },
];

export default function Contact() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, type: "contact" }),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "Something went wrong");
      }

      setStatus("success");
      reset();
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    }
  };

  return (
    <section
      id="contact"
      className="bg-navy py-24 lg:py-32 relative overflow-hidden"
      aria-label="Contact us"
    >
      {/* Background decoration */}
      <div
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 80% 50%, #c9a96e 0%, transparent 60%)",
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-16">
          <SectionHeader
            eyebrow="Get In Touch"
            title="Contact Us"
            subtitle="Have a question or ready to book? Reach out and our team will respond promptly."
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Left — Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-8"
          >
            <div>
              <h3 className="font-heading text-2xl font-light text-cream mb-4">
                We&apos;re Here to Help
              </h3>
              <p className="text-silver text-sm leading-relaxed">
                Whether you have a question about our services, need to modify a
                booking, or want to plan a custom route — our team is ready to
                assist you. Luxury service begins with the first conversation.
              </p>
            </div>

            {/* Contact details */}
            <div className="flex flex-col gap-5" role="list" aria-label="Contact information">
              {contactDetails.map((detail, i) => {
                const Icon = detail.icon;
                return (
                  <motion.div
                    key={detail.label}
                    role="listitem"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 * i, duration: 0.5 }}
                    className="flex items-start gap-4 group"
                  >
                    <div
                      className="w-10 h-10 shrink-0 border border-gold/20 bg-gold/5 flex items-center justify-center group-hover:border-gold/40 group-hover:bg-gold/10 transition-all duration-300"
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4 text-gold" strokeWidth={1.5} />
                    </div>
                    <div>
                      <p className="text-xs tracking-[0.15em] uppercase text-silver-600 mb-1">
                        {detail.label}
                      </p>
                      {detail.href ? (
                        <a
                          href={detail.href}
                          className="text-cream hover:text-gold transition-colors duration-200 text-sm font-medium"
                        >
                          {detail.value}
                        </a>
                      ) : (
                        <p className="text-cream text-sm font-medium">
                          {detail.value}
                        </p>
                      )}
                      <p className="text-silver-600 text-xs mt-0.5">
                        {detail.sub}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-gold/20 to-transparent" aria-hidden="true" />

            {/* Trust signals */}
            <div className="flex flex-col gap-3">
              {[
                "Licensed & Insured in NJ & NY",
                "Professional background-checked chauffeurs",
                "Luxury fleet, fully maintained",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div
                    className="w-1 h-1 rounded-full bg-gold"
                    aria-hidden="true"
                  />
                  <span className="text-xs text-silver-600 tracking-wide">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="glass border border-gold/10 p-8 relative">
              {/* Corner accents */}
              <div
                className="absolute top-0 left-0 w-10 h-10 border-t border-l border-gold/30"
                aria-hidden="true"
              />
              <div
                className="absolute bottom-0 right-0 w-10 h-10 border-b border-r border-gold/30"
                aria-hidden="true"
              />

              <AnimatePresence mode="wait">
                {status === "success" ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center py-12 text-center gap-5"
                    role="status"
                    aria-live="polite"
                  >
                    <div className="w-14 h-14 border border-gold/30 flex items-center justify-center">
                      <CheckCircle2 className="h-7 w-7 text-gold" />
                    </div>
                    <div>
                      <h4 className="font-heading text-2xl font-light text-cream mb-2">
                        Message Sent
                      </h4>
                      <p className="text-silver text-sm">
                        We&apos;ll be in touch shortly. Thank you for reaching
                        out to Kyzen Airport Service.
                      </p>
                    </div>
                    <button
                      onClick={() => setStatus("idle")}
                      className="text-xs tracking-[0.15em] uppercase text-gold/70 hover:text-gold transition-colors"
                    >
                      Send Another Message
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
                    className="flex flex-col gap-5"
                    aria-label="Contact form"
                  >
                    <h3 className="font-heading text-xl font-light text-cream mb-1">
                      Send a Message
                    </h3>

                    {/* Error */}
                    <AnimatePresence>
                      {status === "error" && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="flex items-start gap-3 p-3 bg-red-500/10 border border-red-500/30 text-red-400"
                          role="alert"
                        >
                          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                          <p className="text-xs">{errorMessage}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <Input
                      label="Your Name"
                      placeholder="John Smith"
                      required
                      error={errors.name?.message}
                      {...register("name")}
                    />
                    <Input
                      label="Email Address"
                      type="email"
                      placeholder="john@example.com"
                      required
                      error={errors.email?.message}
                      {...register("email")}
                    />
                    <Input
                      label="Phone (Optional)"
                      type="tel"
                      placeholder="(555) 000-0000"
                      error={errors.phone?.message}
                      {...register("phone")}
                    />
                    <Textarea
                      label="Message"
                      placeholder="How can we assist you?"
                      required
                      rows={5}
                      error={errors.message?.message}
                      {...register("message")}
                    />

                    <Button
                      type="submit"
                      variant="gold"
                      size="lg"
                      isLoading={status === "loading"}
                      fullWidth
                      rightIcon={
                        status !== "loading" ? (
                          <Send className="h-4 w-4" />
                        ) : undefined
                      }
                    >
                      {status === "loading" ? "Sending..." : "Send Message"}
                    </Button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
