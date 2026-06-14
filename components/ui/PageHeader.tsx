"use client";

import { motion } from "framer-motion";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}

export default function PageHeader({ eyebrow, title, subtitle }: PageHeaderProps) {
  return (
    <section
      className="relative pt-36 pb-16 bg-navy overflow-hidden"
      aria-label="Page header"
    >
      {/* Top gold line */}
      <div
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent"
        aria-hidden="true"
      />
      {/* Bottom gold line */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent"
        aria-hidden="true"
      />
      {/* Subtle glow */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{ backgroundImage: "radial-gradient(circle at 50% 100%, #c9a96e, transparent 60%)" }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
          className="flex flex-col items-start gap-4"
        >
          {eyebrow && (
            <span className="text-xs tracking-[0.25em] uppercase text-gold font-medium flex items-center gap-3">
              <span className="w-8 h-px bg-gold" aria-hidden="true" />
              {eyebrow}
            </span>
          )}
          <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl font-light text-cream leading-[1.05]">
            {title}
          </h1>
          {subtitle && (
            <p className="text-silver text-base md:text-lg leading-relaxed max-w-2xl">
              {subtitle}
            </p>
          )}
        </motion.div>
      </div>
    </section>
  );
}
