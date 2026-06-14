"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  LogOut,
  Car,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Bookings", href: "/admin/bookings", icon: CalendarCheck, exact: false },
  { label: "Drivers", href: "/admin/drivers", icon: Users, exact: false },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <aside className="w-64 shrink-0 bg-navy border-r border-gold/10 flex flex-col min-h-screen">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-gold/10">
        <Link href="/" className="block group">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gold/10 border border-gold/30 flex items-center justify-center">
              <Car className="h-4 w-4 text-gold" />
            </div>
            <div>
              <p className="font-heading text-sm tracking-[0.2em] text-cream font-light">
                KYZEN
              </p>
              <p className="text-[0.55rem] tracking-[0.15em] uppercase text-gold/70">
                Admin Panel
              </p>
            </div>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-6 space-y-1" aria-label="Admin navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "flex items-center gap-3 px-3 py-2.5 text-sm transition-all duration-200 group",
                active
                  ? "bg-gold/10 text-gold border-l-2 border-gold pl-[10px]"
                  : "text-silver hover:text-cream hover:bg-white/5 border-l-2 border-transparent",
              ].join(" ")}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-gold/10 space-y-1">
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2 text-xs text-silver-600 hover:text-silver transition-colors"
        >
          ← Back to website
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-silver hover:text-red-400 transition-colors duration-200"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
