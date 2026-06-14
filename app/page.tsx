import type { Metadata } from "next";
import Hero from "@/components/sections/Hero";
import HomeStrip from "@/components/sections/HomeStrip";

export const metadata: Metadata = {
  title: "Kyzen Airport Service | Premium Luxury Chauffeur & Transportation",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <HomeStrip />
    </>
  );
}
