"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Star } from "lucide-react";
import Button from "@/components/ui/Button";

const heroStats = [
  { value: "10+", label: "Years Experience" },
  { value: "5,000+", label: "Rides Completed" },
  { value: "100%", label: "Client Satisfaction" },
  { value: "24/7", label: "Available" },
];

export default function Hero() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const imageY = useTransform(scrollY, [0, 600], [0, 120]);
  const contentY = useTransform(scrollY, [0, 600], [0, -60]);
  const opacity = useTransform(scrollY, [0, 500], [1, 0]);

  const handleScrollDown = () => {
    window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
  };

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 32 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.9,
        ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
      },
    },
  };

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative h-screen min-h-[600px] flex flex-col overflow-hidden"
      aria-label="Hero section"
    >
      {/* Background Image with Parallax */}
      <motion.div
        className="absolute inset-0"
        style={{ y: imageY }}
      >
        <Image
          src="/hero-bg.png"
          alt="Professional chauffeur opening luxury vehicle door for elegant client"
          fill
          priority
          quality={90}
          className="object-cover object-center scale-105"
          sizes="100vw"
        />
      </motion.div>

      {/* Gradient Overlays */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-obsidian/85 via-obsidian/60 to-obsidian"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-obsidian/70 via-obsidian/30 to-obsidian/20"
        aria-hidden="true"
      />

      {/* Subtle texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          backgroundSize: "200px 200px",
        }}
        aria-hidden="true"
      />

      {/* Main content */}
      <motion.div
        className="relative z-10 flex flex-col justify-center flex-1 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full"
        style={{ y: contentY, opacity }}
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-4xl"
        >
          {/* Trust badge */}
          <motion.div
            variants={itemVariants}
            className="flex items-center gap-2 mb-6"
          >
            <div className="flex items-center gap-0.5" aria-label="5 star rating">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="h-3.5 w-3.5 fill-gold text-gold"
                  aria-hidden="true"
                />
              ))}
            </div>
            <span className="text-xs tracking-[0.2em] uppercase text-gold/80 font-medium">
              5-Star Luxury Transportation
            </span>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            variants={itemVariants}
            className="font-heading text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-light leading-[0.95] tracking-tight text-cream mb-6"
          >
            Premium{" "}
            <em className="not-italic text-gradient-gold">Airport</em>
            <br />
            <span className="font-normal">&amp; Chauffeur</span>
            <br />
            Services
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            variants={itemVariants}
            className="text-silver text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl mb-10 font-light"
          >
            Reliable, Luxury Transportation for Airports, Wine Tours, Weddings,
            Corporate Travel and Special Events.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-wrap items-center gap-4"
          >
            <Link href="/contact">
              <Button size="lg" variant="gold">Get a Quote</Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline">Contact Us</Button>
            </Link>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Stats bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="relative z-10 border-t border-cream/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {heroStats.map((stat, i) => (
              <div
                key={stat.label}
                className={[
                  "py-5 flex flex-col items-center gap-1",
                  i < heroStats.length - 1
                    ? "border-r border-cream/10"
                    : "",
                ].join(" ")}
              >
                <span className="font-heading text-2xl font-light text-gold">
                  {stat.value}
                </span>
                <span className="text-xs tracking-[0.12em] uppercase text-silver-600">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        onClick={handleScrollDown}
        className="absolute bottom-24 right-8 z-10 hidden md:flex flex-col items-center gap-2 text-silver/50 hover:text-gold transition-colors duration-300 group cursor-pointer"
        aria-label="Scroll down to services"
      >
        <span className="text-[0.6rem] tracking-[0.25em] uppercase rotate-90 origin-center translate-x-2">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <ArrowDown className="h-4 w-4" />
        </motion.div>
      </motion.button>
    </section>
  );
}
