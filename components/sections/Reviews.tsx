"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Star, Quote } from "lucide-react";
import SectionHeader from "@/components/ui/SectionHeader";

const testimonials = [
  {
    id: "1",
    name: "Michael R.",
    location: "New York, NY",
    rating: 5,
    text: "Exceptional service from start to finish. The chauffeur was early, the vehicle was immaculate, and the ride was incredibly smooth. Kyzen has completely changed how I travel to JFK.",
    service: "Airport Transfer",
    date: "March 2025",
  },
  {
    id: "2",
    name: "Sarah & James W.",
    location: "Summit, NJ",
    rating: 5,
    text: "We used Kyzen for our wedding and it was beyond perfect. The Escalade was gorgeous, our driver was professional and kind, and everything ran flawlessly. Highly recommend!",
    service: "Wedding Transportation",
    date: "February 2025",
  },
  {
    id: "3",
    name: "David C.",
    location: "Hoboken, NJ",
    rating: 5,
    text: "Our corporate team uses Kyzen exclusively for client pickups. The level of professionalism and punctuality is unmatched. Our clients are always impressed. Five stars every time.",
    service: "Corporate Travel",
    date: "April 2025",
  },
  {
    id: "4",
    name: "Amanda T.",
    location: "Short Hills, NJ",
    rating: 5,
    text: "Booked a wine tour through the Hudson Valley and it was the best decision. Comfortable, luxurious, and the driver had wonderful recommendations. Absolutely magical day.",
    service: "Wine Tour",
    date: "January 2025",
  },
  {
    id: "5",
    name: "Robert & Linda F.",
    location: "Princeton, NJ",
    rating: 5,
    text: "Used Kyzen for our anniversary dinner in the city. Made the night feel truly special — door-to-door luxury service and a driver who was discreet and professional. Will book again.",
    service: "Special Event",
    date: "March 2025",
  },
  {
    id: "6",
    name: "Jennifer M.",
    location: "Montclair, NJ",
    rating: 5,
    text: "I was flying into Newark at 2am and was nervous about transportation. Kyzen had a driver waiting with a sign, helped with my luggage, and got me home safely. Truly 5-star service.",
    service: "Airport Transfer",
    date: "April 2025",
  },
];

const allCards = [...testimonials, ...testimonials];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${
            i < rating ? "fill-gold text-gold" : "text-silver-700"
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function TestimonialCard({ item }: { item: (typeof testimonials)[0] }) {
  return (
    <article className="shrink-0 w-80 sm:w-96 glass border border-silver-700/20 hover:border-gold/25 transition-all duration-300 p-7 flex flex-col gap-4 group">
      {/* Quote icon */}
      <div aria-hidden="true">
        <Quote className="h-7 w-7 text-gold/30 group-hover:text-gold/50 transition-colors duration-300 -scale-x-100" />
      </div>

      {/* Rating */}
      <StarRating rating={item.rating} />

      {/* Text */}
      <blockquote className="text-sm text-silver leading-relaxed flex-1 italic font-light">
        &ldquo;{item.text}&rdquo;
      </blockquote>

      {/* Footer */}
      <div className="flex items-end justify-between pt-3 border-t border-silver-700/20">
        <div>
          <p className="text-cream text-sm font-medium">{item.name}</p>
          <p className="text-silver-600 text-xs mt-0.5">{item.location}</p>
        </div>
        <div className="text-right">
          <p className="text-gold text-xs tracking-wide">{item.service}</p>
          <p className="text-silver-700 text-xs mt-0.5">{item.date}</p>
        </div>
      </div>
    </article>
  );
}

export default function Reviews() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: false });

  return (
    <section
      id="reviews"
      ref={sectionRef}
      className="bg-navy py-24 lg:py-32 overflow-hidden relative"
      aria-label="Client reviews"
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-14">
        <SectionHeader
          eyebrow="Client Reviews"
          title="What Our Clients Say"
          subtitle="Our reputation is built on thousands of exceptional rides and the trust of our valued clients."
        />

        {/* Aggregate rating */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center gap-4 mt-6"
        >
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className="h-5 w-5 fill-gold text-gold"
                aria-hidden="true"
              />
            ))}
          </div>
          <div className="text-silver-600 text-sm">
            <span className="text-cream font-medium">5.0</span> average rating
            &bull;{" "}
            <span className="text-cream font-medium">200+</span> reviews
          </div>
        </motion.div>
      </div>

      {/* Carousel */}
      <div
        className="marquee-container relative"
        aria-label="Scrolling testimonials"
      >
        {/* Left fade */}
        <div
          className="absolute left-0 top-0 bottom-0 w-24 lg:w-40 bg-gradient-to-r from-navy to-transparent z-10 pointer-events-none"
          aria-hidden="true"
        />
        {/* Right fade */}
        <div
          className="absolute right-0 top-0 bottom-0 w-24 lg:w-40 bg-gradient-to-l from-navy to-transparent z-10 pointer-events-none"
          aria-hidden="true"
        />

        <div
          className="marquee-track flex gap-5 w-max"
          style={{ animation: "marquee 50s linear infinite" }}
          role="list"
        >
          {allCards.map((item, index) => (
            <div key={`${item.id}-${index}`} role="listitem">
              <TestimonialCard item={item} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
