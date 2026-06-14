"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, MapPin, Users, Luggage } from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import type { Booking, BookingStatus } from "@/lib/supabase";

const STATUS_FILTERS: { label: string; value: string }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "In Progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/bookings?status=${statusFilter}&limit=100`)
      .then((r) => r.json())
      .then((data) => {
        setBookings(data.bookings ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [statusFilter]);

  const filtered = bookings.filter((b) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      b.name.toLowerCase().includes(q) ||
      b.email.toLowerCase().includes(q) ||
      b.phone.includes(q) ||
      b.pickup_address.toLowerCase().includes(q) ||
      b.dropoff_address.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-heading text-3xl font-light text-cream">Bookings</h1>
          <p className="text-silver text-sm mt-1">{filtered.length} booking{filtered.length !== 1 ? "s" : ""} shown</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-silver-600 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, address..."
            className="w-full bg-navy border border-silver-700/30 text-cream placeholder:text-silver-700 pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-gold/50 transition-colors"
          />
        </div>
        {/* Status tabs */}
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={[
                "px-3 py-1.5 text-xs tracking-wide transition-colors border",
                statusFilter === f.value
                  ? "bg-gold text-obsidian border-gold font-semibold"
                  : "bg-transparent text-silver border-silver-700/30 hover:border-silver-700/60",
              ].join(" ")}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-navy border border-silver-700/20 overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-silver-600 text-sm">Loading bookings...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-silver-600 text-sm">No bookings found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-silver-700/20">
                {["Status", "Client", "Pickup → Drop-off", "Date & Time", "PAX", "Driver", ""].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs tracking-[0.1em] uppercase text-silver-600 font-medium whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-silver-700/10">
              {filtered.map((booking) => (
                <tr
                  key={booking.id}
                  className="hover:bg-white/3 transition-colors group"
                >
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <StatusBadge status={booking.status as BookingStatus} />
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-cream font-medium">{booking.name}</p>
                    <p className="text-silver-600 text-xs">{booking.phone}</p>
                  </td>
                  <td className="px-4 py-3.5 max-w-xs">
                    <div className="flex flex-col gap-0.5">
                      <span className="flex items-center gap-1 text-silver text-xs truncate">
                        <MapPin className="h-3 w-3 text-green-400 shrink-0" />
                        {booking.pickup_address}
                      </span>
                      <span className="flex items-center gap-1 text-silver text-xs truncate">
                        <MapPin className="h-3 w-3 text-red-400 shrink-0" />
                        {booking.dropoff_address}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <p className="text-gold text-xs">{booking.date}</p>
                    <p className="text-silver-600 text-xs">{booking.time}</p>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="flex items-center gap-1 text-silver text-xs">
                      <Users className="h-3 w-3" /> {booking.passengers}
                    </span>
                    <span className="flex items-center gap-1 text-silver-600 text-xs">
                      <Luggage className="h-3 w-3" /> {booking.bags}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-silver-600">
                    {(booking.drivers as { name?: string } | undefined)?.name ?? (
                      <span className="text-yellow-500/70">Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/admin/bookings/${booking.id}`}
                      className="flex items-center gap-1 text-xs text-silver-600 group-hover:text-gold transition-colors"
                    >
                      View <ArrowRight className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
