"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import SectionHeader from "@/components/ui/SectionHeader";

const faqs = [
  {
    id: "booking-advance",
    question: "How far in advance should I book my transportation?",
    answer:
      "We recommend booking at least 24–48 hours in advance to guarantee vehicle availability and optimal scheduling. For weddings, corporate events, or large groups, we suggest booking 2–4 weeks ahead. That said, we do our best to accommodate last-minute requests — call us directly for urgent bookings.",
  },
  {
    id: "airport-pickups",
    question: "Do you provide airport pickups and what airports do you serve?",
    answer:
      "Yes, airport transfers are one of our core services. We serve all major New York and New Jersey airports including Newark Liberty (EWR), John F. Kennedy (JFK), LaGuardia (LGA), Teterboro (TEB), and Philadelphia (PHL). We track your flight in real time, so we're always there when you land — even if your flight is delayed.",
  },
  {
    id: "event-transportation",
    question: "Can I book transportation for events, concerts, or sporting events?",
    answer:
      "Absolutely. We provide elegant and reliable transportation for all types of events — sporting events, concerts, galas, proms, theater nights, and more. We handle the logistics so you can focus on enjoying the occasion. For group events, we offer multi-vehicle coordination and dedicated event liaisons.",
  },
  {
    id: "large-groups",
    question: "Do you accommodate large groups?",
    answer:
      "Yes, we specialize in group transportation. Our fleet includes luxury SUVs, executive vans, and stretch vehicles that can accommodate groups of various sizes. For very large groups or corporate shuttles, we coordinate fleets of multiple vehicles with synchronized arrival and departure schedules.",
  },
  {
    id: "trained-chauffeurs",
    question: "Are your chauffeurs professionally trained and vetted?",
    answer:
      "Absolutely. All Kyzen chauffeurs undergo a comprehensive background check, drug screening, and defensive driving certification. They are trained in professional etiquette, client confidentiality, and luxury service standards. Our drivers are punctual, impeccably dressed, and committed to delivering a world-class experience.",
  },
  {
    id: "cancellation",
    question: "What is your cancellation policy?",
    answer:
      "We understand plans change. Cancellations made more than 24 hours in advance receive a full refund. Cancellations within 24 hours may be subject to a cancellation fee. For large events and weddings, specific cancellation terms will be outlined in your service agreement. Please contact us as soon as possible if you need to modify or cancel your booking.",
  },
  {
    id: "payment",
    question: "What payment methods do you accept?",
    answer:
      "We accept all major credit and debit cards, corporate accounts, and bank transfers. For repeat clients and corporate accounts, we offer monthly invoicing. Deposits may be required for large bookings or events. All transactions are processed securely.",
  },
];

interface FAQItemProps {
  item: (typeof faqs)[0];
  isOpen: boolean;
  onToggle: () => void;
  index: number;
}

function FAQItem({ item, isOpen, onToggle, index }: FAQItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={[
        "border transition-all duration-300",
        isOpen
          ? "border-gold/30 bg-navy-800/40"
          : "border-silver-700/20 hover:border-silver-700/40 bg-transparent",
      ].join(" ")}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left group"
        aria-expanded={isOpen}
        aria-controls={`faq-answer-${item.id}`}
        id={`faq-question-${item.id}`}
      >
        <span
          className={[
            "text-sm sm:text-base font-light leading-snug transition-colors duration-200",
            isOpen ? "text-gold" : "text-cream group-hover:text-gold",
          ].join(" ")}
        >
          {item.question}
        </span>
        <span
          className={[
            "shrink-0 w-7 h-7 border flex items-center justify-center transition-all duration-300",
            isOpen
              ? "border-gold bg-gold/10 text-gold"
              : "border-silver-700/40 text-silver-600 group-hover:border-gold/40 group-hover:text-gold",
          ].join(" ")}
          aria-hidden="true"
        >
          {isOpen ? (
            <Minus className="h-3.5 w-3.5" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={`faq-answer-${item.id}`}
            role="region"
            aria-labelledby={`faq-question-${item.id}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6 text-sm text-silver leading-relaxed border-t border-silver-700/20 pt-4">
              {item.answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FAQ() {
  const [openId, setOpenId] = useState<string | null>("booking-advance");

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="bg-obsidian py-24 lg:py-32 relative"
      aria-label="Frequently asked questions"
    >
      {/* Background decoration */}
      <div
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent"
        aria-hidden="true"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14">
          <SectionHeader
            eyebrow="FAQ"
            title="Frequently Asked Questions"
            subtitle="Everything you need to know about our luxury transportation services."
          />
        </div>

        <div
          className="flex flex-col gap-3"
          role="list"
          aria-label="FAQ list"
        >
          {faqs.map((faq, index) => (
            <div key={faq.id} role="listitem">
              <FAQItem
                item={faq}
                isOpen={openId === faq.id}
                onToggle={() => handleToggle(faq.id)}
                index={index}
              />
            </div>
          ))}
        </div>

        {/* Still have questions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-12 text-center"
        >
          <p className="text-silver-600 text-sm mb-4">
            Still have questions?
          </p>
          <a
            href="tel:8622714341"
            className="inline-flex items-center gap-2 text-gold hover:text-gold-400 transition-colors duration-200 text-sm tracking-wide border-b border-gold/30 hover:border-gold pb-0.5"
          >
            Call us at (862) 271-4341
          </a>
        </motion.div>
      </div>
    </section>
  );
}
