"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

function isMinimalChromeRoute(pathname: string | null) {
  return (
    (pathname?.startsWith("/admin") ?? false) ||
    (pathname?.startsWith("/confirm") ?? false)
  );
}

export function ConditionalNavbar() {
  const pathname = usePathname();
  if (isMinimalChromeRoute(pathname)) return null;
  return <Navbar />;
}

export function ConditionalFooter() {
  const pathname = usePathname();
  if (isMinimalChromeRoute(pathname)) return null;
  return <Footer />;
}
