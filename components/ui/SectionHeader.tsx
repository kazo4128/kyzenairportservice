"use client";

import { motion } from "framer-motion";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  centered?: boolean;
  light?: boolean;
  className?: string;
}

export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  centered = true,
  light = false,
  className = "",
}: SectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={[
        "flex flex-col gap-4",
        centered ? "items-center text-center" : "items-start text-left",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {eyebrow && (
        <div className="flex items-center gap-3">
          {!centered && (
            <div className="w-8 h-px bg-gold" aria-hidden="true" />
          )}
          <span className="text-xs tracking-[0.25em] uppercase text-gold font-medium">
            {eyebrow}
          </span>
          {centered && (
            <span className="w-8 h-px bg-gold" aria-hidden="true" />
          )}
        </div>
      )}

      {centered && eyebrow && (
        <div className="gold-line mx-auto" aria-hidden="true" />
      )}

      <h2
        className={[
          "font-heading text-4xl md:text-5xl lg:text-6xl font-light leading-[1.1]",
          light ? "text-obsidian" : "text-cream",
        ].join(" ")}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={[
            "max-w-2xl text-base md:text-lg leading-relaxed",
            light ? "text-silver-600" : "text-silver",
            centered ? "mx-auto" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
