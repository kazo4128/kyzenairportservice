import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import Services from "@/components/sections/Services";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Luxury airport transfers, wine tours, weddings, corporate travel, sporting events, and private chauffeur services in New Jersey & New York.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="What We Offer"
        title="Our Services"
        subtitle="From seamless airport transfers to exclusive event transportation — we deliver an elevated experience every time."
      />
      <Services />
    </>
  );
}
