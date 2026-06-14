import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import {
  ConditionalNavbar,
  ConditionalFooter,
} from "@/components/layout/ConditionalSiteChrome";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#080808",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "Kyzen Airport Service | Premium Luxury Chauffeur & Transportation",
    template: "%s | Kyzen Airport Service",
  },
  description:
    "Premium luxury chauffeur and transportation services in New Jersey & New York. Airport transfers, wine tours, weddings, corporate travel, and special events. Available 24/7.",
  keywords: [
    "luxury chauffeur",
    "airport transfer",
    "limousine service",
    "NJ chauffeur",
    "NYC airport transfer",
    "wedding transportation",
    "wine tour limousine",
    "corporate travel",
    "executive car service",
    "airport service New Jersey",
  ],
  authors: [{ name: "Kyzen Airport Service" }],
  creator: "Kyzen Airport Service",
  publisher: "Kyzen Airport Service",
  metadataBase: new URL("https://kyzenairportservice.com"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://kyzenairportservice.com",
    siteName: "Kyzen Airport Service",
    title: "Kyzen Airport Service | Premium Luxury Chauffeur & Transportation",
    description:
      "Premium luxury chauffeur and transportation services in New Jersey & New York.",
    images: [
      {
        url: "/kyzen-logo.png",
        width: 1200,
        height: 630,
        alt: "Kyzen Airport Service",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kyzen Airport Service | Premium Luxury Chauffeur & Transportation",
    description: "Premium luxury chauffeur and transportation services in NJ & NYC.",
    images: ["/kyzen-logo.png"],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable} scroll-smooth`}>
        <body className="bg-obsidian text-cream antialiased overflow-x-hidden flex flex-col min-h-screen" suppressHydrationWarning>
        <ConditionalNavbar />
        <main className="flex-1">{children}</main>
        <ConditionalFooter />
      </body>
    </html>
  );
}
