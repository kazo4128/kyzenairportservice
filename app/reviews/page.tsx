import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import Reviews from "@/components/sections/Reviews";

export const metadata: Metadata = {
  title: "Client Reviews",
  description:
    "Read what our clients say about Kyzen Airport Service. Real reviews from satisfied customers across New Jersey and New York.",
};

export default function ReviewsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Client Reviews"
        title="What Our Clients Say"
        subtitle="Real experiences from clients who trust Kyzen for their most important journeys."
      />
      <Reviews />
    </>
  );
}
