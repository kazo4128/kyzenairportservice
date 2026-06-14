import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import QuoteForm from "@/components/sections/QuoteForm";
import Contact from "@/components/sections/Contact";

export const metadata: Metadata = {
  title: "Contact & Quote",
  description:
    "Request a personalized quote or contact the Kyzen Airport Service team. We respond within 2 hours.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Get In Touch"
        title="Contact & Quote"
        subtitle="Request a personalized quote or reach out directly. We respond within 2 hours."
      />
      <QuoteForm />
      <Contact />
    </>
  );
}
