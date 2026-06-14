"use client";

import { motion } from "framer-motion";
import {
  Plane,
  Wine,
  Gem,
  Sparkles,
  Trophy,
  Briefcase,
  User,
  Navigation,
} from "lucide-react";
import Link from "next/link";
import SectionHeader from "@/components/ui/SectionHeader";
import Button from "@/components/ui/Button";

const services = [
  {
    id: "airport-transfers",
    title: "Airport Transfers",
    description:
      "Seamless pickups and drop-offs at JFK, EWR, LGA, and all major airports. Flight tracking included.",
    icon: Plane,
    highlight: true,
  },
  {
    id: "wine-tours",
    title: "Wine Tours",
    description:
      "Curated wine country experiences with a designated, professional chauffeur throughout your journey.",
    icon: Wine,
    highlight: false,
  },
  {
    id: "weddings",
    title: "Weddings",
    description:
      "Make your special day unforgettable with our elegant fleet and impeccably dressed chauffeurs.",
    icon: Gem,
    highlight: false,
  },
  {
    id: "special-events",
    title: "Special Events",
    description:
      "Galas, anniversaries, proms, and celebrations — we ensure you arrive in style every time.",
    icon: Sparkles,
    highlight: false,
  },
  {
    id: "sporting-events",
    title: "Sporting Events",
    description:
      "Game days and championship events covered. Relax while we handle all transportation logistics.",
    icon: Trophy,
    highlight: false,
  },
  {
    id: "corporate",
    title: "Corporate Transportation",
    description:
      "Executive travel for clients, executives, and teams. Punctual, professional, and discreet.",
    icon: Briefcase,
    highlight: true,
  },
  {
    id: "private-chauffeur",
    title: "Private Chauffeur",
    description:
      "Dedicated chauffeur services for the day, week, or extended periods tailored to your schedule.",
    icon: User,
    highlight: false,
  },
  {
    id: "long-distance",
    title: "Long Distance",
    description:
      "Intercity and interstate transportation with comfort and luxury for every mile of the journey.",
    icon: Navigation,
    highlight: false,
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  },
};

export default function Services() {

  return (
    <section
      id="services"
      className="bg-navy py-24 lg:py-32 relative overflow-hidden"
      aria-label="Our services"
    >
      {/* Background decoration */}
      <div
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 80%, #c9a96e 0%, transparent 50%), radial-gradient(circle at 80% 20%, #c9a96e 0%, transparent 50%)",
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-16 lg:mb-20">
          <SectionHeader
            eyebrow="What We Offer"
            title="World-Class Transportation Services"
            subtitle="From private airport transfers to exclusive event transportation, we deliver a seamless luxury experience every time."
          />
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-silver-700/10"
          role="list"
          aria-label="Service categories"
        >
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <motion.article
                key={service.id}
                variants={cardVariants}
                className="group relative bg-navy hover:bg-navy-700 transition-all duration-500 p-8 flex flex-col gap-5 cursor-default"
                role="listitem"
              >
                {/* Gold accent bar on hover */}
                <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-gold/0 via-gold to-gold/0 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />

                {/* Icon */}
                <div
                  className="relative w-12 h-12 flex items-center justify-center"
                  aria-hidden="true"
                >
                  <div className="absolute inset-0 border border-gold/20 group-hover:border-gold/50 transition-colors duration-300" />
                  <div className="absolute inset-0 bg-gold/5 group-hover:bg-gold/10 transition-colors duration-300" />
                  <Icon
                    className="h-5 w-5 text-gold group-hover:scale-110 transition-transform duration-300"
                    strokeWidth={1.5}
                  />
                </div>

                {/* Content */}
                <div className="flex flex-col gap-3 flex-1">
                  <h3 className="font-heading text-xl font-light tracking-wide text-cream group-hover:text-gold transition-colors duration-300">
                    {service.title}
                  </h3>
                  <p className="text-sm text-silver-600 leading-relaxed group-hover:text-silver transition-colors duration-300">
                    {service.description}
                  </p>
                </div>

                {/* Hover arrow */}
                <div className="flex items-center gap-2 text-gold/0 group-hover:text-gold/80 transition-all duration-300">
                  <div className="h-px w-6 bg-gold/0 group-hover:bg-gold/80 transition-all duration-300" />
                  <span className="text-[0.65rem] tracking-[0.2em] uppercase font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 -translate-x-2 group-hover:translate-x-0">
                    Learn More
                  </span>
                </div>
              </motion.article>
            );
          })}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="flex justify-center mt-14"
        >
          <Link href="/contact">
            <Button size="lg" variant="gold">Book Your Ride</Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
