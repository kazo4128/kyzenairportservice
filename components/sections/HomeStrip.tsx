"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Plane, Wine, Gem, Sparkles, Trophy, Briefcase, User, Navigation,
  ArrowRight, Phone,
} from "lucide-react";
import Button from "@/components/ui/Button";

const services = [
  { title: "Airport Transfers", icon: Plane, href: "/services" },
  { title: "Wine Tours", icon: Wine, href: "/services" },
  { title: "Weddings", icon: Gem, href: "/services" },
  { title: "Special Events", icon: Sparkles, href: "/services" },
  { title: "Sporting Events", icon: Trophy, href: "/services" },
  { title: "Corporate Travel", icon: Briefcase, href: "/services" },
  { title: "Private Chauffeur", icon: User, href: "/services" },
  { title: "Long Distance", icon: Navigation, href: "/services" },
];

const whyItems = [
  { title: "Punctual Guarantee", desc: "We track your flight live and arrive before you land." },
  { title: "Professional Chauffeurs", desc: "Background-checked, licensed, and impeccably dressed." },
  { title: "Luxury Fleet", desc: "Premium vehicles fully maintained to the highest standard." },
  { title: "Available 24/7", desc: "Ready whenever you need us — any hour, any day." },
];

export default function HomeStrip() {
  return (
    <>
      {/* Services quick-look */}
      <section className="bg-navy py-20" aria-label="Services overview">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-xs tracking-[0.25em] uppercase text-gold font-medium flex items-center gap-3 mb-3">
                <span className="w-8 h-px bg-gold" aria-hidden="true" />
                Our Services
              </span>
              <h2 className="font-heading text-4xl md:text-5xl font-light text-cream">
                World-Class Transportation
              </h2>
            </div>
            <Link
              href="/services"
              className="flex items-center gap-2 text-gold hover:text-gold-400 transition-colors text-sm tracking-wide group shrink-0"
            >
              View all services
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-silver-700/10"
          >
            {services.map((s) => {
              const Icon = s.icon;
              return (
                <Link
                  key={s.title}
                  href={s.href}
                  className="group bg-navy hover:bg-navy-700 transition-all duration-300 p-6 flex flex-col items-center gap-3 text-center relative"
                >
                  <div className="w-10 h-10 border border-gold/20 group-hover:border-gold/50 bg-gold/5 group-hover:bg-gold/10 flex items-center justify-center transition-all duration-300">
                    <Icon className="h-4 w-4 text-gold" strokeWidth={1.5} />
                  </div>
                  <span className="text-xs tracking-[0.08em] text-silver group-hover:text-cream transition-colors duration-300">
                    {s.title}
                  </span>
                  <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-gold/0 via-gold to-gold/0 scale-x-0 group-hover:scale-x-100 transition-transform duration-400 origin-left" />
                </Link>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Why Kyzen */}
      <section className="bg-obsidian py-20" aria-label="Why choose Kyzen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {whyItems.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                className="flex flex-col gap-3"
              >
                <div className="w-8 h-px bg-gold" aria-hidden="true" />
                <h3 className="font-heading text-xl font-light text-cream">{item.title}</h3>
                <p className="text-sm text-silver-600 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Strip */}
      <section
        className="bg-navy border-t border-gold/10 py-16"
        aria-label="Book your ride"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <h2 className="font-heading text-3xl md:text-4xl font-light text-cream mb-2">
                Ready to Travel in Style?
              </h2>
              <p className="text-silver text-sm">
                Request your personalized quote in minutes. No obligations.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <a
                href="tel:8622714341"
                className="flex items-center gap-2 text-silver hover:text-gold transition-colors duration-200 text-sm border border-silver-700/30 hover:border-gold/40 px-5 py-3"
              >
                <Phone className="h-4 w-4" />
                (862) 271-4341
              </a>
              <Link href="/contact">
                <Button size="lg" variant="gold">Get a Quote</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
