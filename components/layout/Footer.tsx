"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, ChevronRight } from "lucide-react";

// Custom SVG social icons
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
  </svg>
);
const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);
const LinkedinIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);
const XIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Reviews", href: "/reviews" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

const services = [
  "Airport Transfers", "Wine Tours", "Weddings", "Special Events",
  "Sporting Events", "Corporate Travel", "Private Chauffeur", "Long Distance",
];

const socialLinks = [
  { label: "Instagram", href: "https://instagram.com", icon: <InstagramIcon /> },
  { label: "Facebook", href: "https://facebook.com", icon: <FacebookIcon /> },
  { label: "LinkedIn", href: "https://linkedin.com", icon: <LinkedinIcon /> },
  { label: "X / Twitter", href: "https://x.com", icon: <XIcon /> },
];

export default function Footer() {
  return (
    <footer className="bg-obsidian border-t border-gold/10" role="contentinfo" aria-label="Site footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <Link href="/" className="block">
              <h2 className="font-heading text-3xl font-light tracking-[0.3em] text-cream hover:text-gold transition-colors">
                KYZEN
              </h2>
              <p className="text-[0.6rem] tracking-[0.25em] uppercase text-gold/80 font-medium mt-0.5">
                Airport Service
              </p>
            </Link>
            <p className="text-silver text-sm leading-relaxed max-w-xs">
              Premium luxury chauffeur and transportation services across New Jersey and New York. Your journey, elevated.
            </p>
            <div className="flex items-center gap-3" aria-label="Social media links">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-8 h-8 flex items-center justify-center border border-silver-700/30 text-silver hover:text-gold hover:border-gold/40 transition-all duration-200"
                >
                  {social.icon}
                </motion.a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs tracking-[0.2em] uppercase text-gold font-medium mb-5">Navigation</h3>
            <nav aria-label="Footer navigation">
              <ul className="flex flex-col gap-3">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex items-center gap-1.5 text-sm text-silver hover:text-gold transition-colors duration-200 group"
                    >
                      <ChevronRight className="h-3 w-3 text-gold/40 group-hover:text-gold transition-colors" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-xs tracking-[0.2em] uppercase text-gold font-medium mb-5">Our Services</h3>
            <ul className="flex flex-col gap-3">
              {services.map((service) => (
                <li key={service}>
                  <Link
                    href="/services"
                    className="flex items-center gap-1.5 text-sm text-silver hover:text-gold transition-colors duration-200 group"
                  >
                    <ChevronRight className="h-3 w-3 text-gold/40 group-hover:text-gold transition-colors" />
                    {service}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs tracking-[0.2em] uppercase text-gold font-medium mb-5">Contact</h3>
            <address className="not-italic flex flex-col gap-4">
              <a href="tel:8622714341" className="flex items-start gap-3 text-silver hover:text-gold transition-colors group">
                <Phone className="h-4 w-4 text-gold/60 mt-0.5 shrink-0 group-hover:text-gold transition-colors" />
                <span className="text-sm">(862) 271-4341</span>
              </a>
              <a href="mailto:info@kyzenairportservice.com" className="flex items-start gap-3 text-silver hover:text-gold transition-colors group">
                <Mail className="h-4 w-4 text-gold/60 mt-0.5 shrink-0 group-hover:text-gold transition-colors" />
                <span className="text-sm break-all">info@kyzenairportservice.com</span>
              </a>
              <div className="flex items-start gap-3 text-silver">
                <MapPin className="h-4 w-4 text-gold/60 mt-0.5 shrink-0" />
                <span className="text-sm">New Jersey &amp; New York<br />Metropolitan Area</span>
              </div>
            </address>
            <div className="mt-5 pt-5 border-t border-silver-700/20">
              <p className="text-xs text-gold tracking-[0.1em] uppercase mb-1">Available 24/7</p>
              <p className="text-xs text-silver-600">Book online or call us anytime</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-silver-700/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-silver-600 text-center sm:text-left">
              &copy; {new Date().getFullYear()} Kyzen Airport Service. All rights reserved.
            </p>
            <nav aria-label="Legal links">
              <ul className="flex items-center gap-6">
                {["Privacy Policy", "Terms of Service"].map((item) => (
                  <li key={item}>
                    <a href="#" className="text-xs text-silver-600 hover:text-gold transition-colors duration-200">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
