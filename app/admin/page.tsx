"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck, Clock, CheckCircle2, LayoutDashboard,
  ArrowRight, MapPin, Phone, User,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import type { Booking } from "@/lib/supabase";

interface Stats {
  total: number;
  pending: number;
  today: number;
  completed: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/stats").then((r) => r.json()),
      fetch("/api/admin/bookings?limit=8").then((r) => r.json()),
    ]).then(([statsData, bookingsData]) => {
      setStats(statsData);
      setRecentBookings(bookingsData.bookings ?? []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const statCards = [
    { label: "Total Bookings", value: stats?.total ?? "—", icon: CalendarCheck, color: "text-blue-400" },
    { label: "Pending", value: stats?.pending ?? "—", icon: Clock, color: "text-yellow-400" },
    { label: "Today's Rides", value: stats?.today ?? "—", icon: LayoutDashboard, color: "text-purple-400" },
    { label: "Completed", value: stats?.completed ?? "—", icon: CheckCircle2, color: "text-green-400" },
  ];

  return (
    <div className="p-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-light text-cream">Dashboard</h1>
        <p className="text-silver text-sm mt-1">
          {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-navy border border-silver-700/20 p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs tracking-[0.1em] uppercase text-silver-600">{card.label}</p>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </div>
              <p className={`font-heading text-4xl font-light ${loading ? "animate-pulse text-silver-700" : "text-cream"}`}>
                {loading ? "—" : card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Recent Bookings */}
      <div className="bg-navy border border-silver-700/20">
        <div className="flex items-center justify-between px-6 py-4 border-b border-silver-700/20">
          <h2 className="text-sm font-medium text-cream tracking-wide">Recent Bookings</h2>
          <Link
            href="/admin/bookings"
            className="flex items-center gap-1.5 text-xs text-gold hover:text-gold-400 transition-colors"
          >
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-silver-600 text-sm">Loading...</div>
        ) : recentBookings.length === 0 ? (
          <div className="p-8 text-center text-silver-600 text-sm">
            No bookings yet. They will appear here when customers submit the quote form.
          </div>
        ) : (
          <div className="divide-y divide-silver-700/10">
            {recentBookings.map((booking) => (
              <Link
                key={booking.id}
                href={`/admin/bookings/${booking.id}`}
                className="flex items-center gap-4 px-6 py-4 hover:bg-white/3 transition-colors group"
              >
                {/* Status */}
                <StatusBadge status={booking.status} />

                {/* Info */}
                <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                  <div className="flex items-center gap-1.5 text-sm text-cream truncate">
                    <User className="h-3.5 w-3.5 text-silver-600 shrink-0" />
                    {booking.name}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-silver truncate">
                    <MapPin className="h-3 w-3 text-silver-600 shrink-0" />
                    {booking.pickup_address}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-silver-600">
                    <Phone className="h-3 w-3 shrink-0" />
                    {booking.phone}
                  </div>
                </div>

                {/* Date */}
                <div className="text-right shrink-0">
                  <p className="text-xs text-gold">{booking.date}</p>
                  <p className="text-xs text-silver-600">{booking.time}</p>
                </div>

                <ArrowRight className="h-4 w-4 text-silver-700 group-hover:text-gold transition-colors shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
