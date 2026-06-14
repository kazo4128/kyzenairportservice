"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Phone } from "lucide-react";
import Button from "@/components/ui/Button";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Reviews", href: "/reviews" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
        className={[
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          isScrolled
            ? "bg-obsidian/90 backdrop-blur-xl border-b border-gold/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
            : "bg-transparent",
        ].join(" ")}
        role="banner"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/" className="flex flex-col leading-none group">
              <span className="font-heading text-2xl font-light tracking-[0.3em] text-cream group-hover:text-gold transition-colors duration-300">
                KYZEN
              </span>
              <span className="text-[0.55rem] tracking-[0.25em] uppercase text-gold/80 font-medium -mt-0.5">
                Airport Service
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={[
                    "text-xs tracking-[0.15em] uppercase transition-all duration-200 relative group",
                    isActive(link.href)
                      ? "text-gold"
                      : "text-silver hover:text-cream",
                  ].join(" ")}
                  aria-current={isActive(link.href) ? "page" : undefined}
                >
                  {link.label}
                  <span
                    className={[
                      "absolute -bottom-0.5 left-0 h-px bg-gold transition-all duration-300",
                      isActive(link.href) ? "w-full" : "w-0 group-hover:w-full",
                    ].join(" ")}
                  />
                </Link>
              ))}
            </nav>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-4">
              <a
                href="tel:8622714341"
                className="flex items-center gap-2 text-silver hover:text-gold transition-colors duration-200 text-xs tracking-wide"
                aria-label="Call us at (862) 271-4341"
              >
                <Phone className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">(862) 271-4341</span>
              </a>
              <Link href="/contact">
                <Button size="sm" variant="gold">Get a Quote</Button>
              </Link>
            </div>

            {/* Mobile Hamburger */}
            <button
              className="md:hidden text-cream hover:text-gold transition-colors duration-200 p-2 -mr-2"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={mobileOpen ? "close" : "open"}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </motion.div>
              </AnimatePresence>
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            className="fixed inset-0 z-40 bg-obsidian/97 backdrop-blur-xl flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col items-center justify-center flex-1 gap-8 px-8 pt-20">
              <div className="gold-line" aria-hidden="true" />
              <nav className="flex flex-col items-center gap-6 w-full">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.4 }}
                  >
                    <Link
                      href={link.href}
                      className={[
                        "font-heading text-3xl font-light transition-colors duration-200 tracking-wider",
                        isActive(link.href) ? "text-gold" : "text-cream hover:text-gold",
                      ].join(" ")}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <div className="gold-line" aria-hidden="true" />
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-col items-center gap-4 w-full max-w-xs"
              >
                <Link href="/contact" className="w-full">
                  <Button variant="gold" size="lg" fullWidth>Get a Quote</Button>
                </Link>
                <a
                  href="tel:8622714341"
                  className="flex items-center gap-2 text-silver hover:text-gold transition-colors text-sm tracking-wide"
                >
                  <Phone className="h-4 w-4" />
                  (862) 271-4341
                </a>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
