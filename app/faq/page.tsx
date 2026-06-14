import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import FAQ from "@/components/sections/FAQ";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to the most common questions about Kyzen Airport Service — booking, vehicles, chauffeurs, cancellations, and more.",
};

export default function FAQPage() {
  return (
    <>
      <PageHeader
        eyebrow="FAQ"
        title="Frequently Asked Questions"
        subtitle="Everything you need to know before booking your luxury transportation."
      />
      <FAQ />
    </>
  );
}
