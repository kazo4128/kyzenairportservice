"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Car, Phone, Mail, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import type { Driver } from "@/lib/supabase";

export default function AdminDriversPage() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/drivers")
      .then((r) => r.json())
      .then((data) => {
        setDrivers(data.drivers ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const toggleStatus = async (driver: Driver) => {
    setTogglingId(driver.id);
    const newStatus = driver.status === "active" ? "inactive" : "active";
    const res = await fetch("/api/admin/drivers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: driver.id, status: newStatus }),
    });
    if (res.ok) {
      setDrivers((prev) =>
        prev.map((d) => (d.id === driver.id ? { ...d, status: newStatus } : d))
      );
    }
    setTogglingId(null);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-light text-cream">Drivers</h1>
          <p className="text-silver text-sm mt-1">
            {drivers.filter((d) => d.status === "active").length} active · {drivers.length} total
          </p>
        </div>
        <Link
          href="/admin/drivers/new"
          className="flex items-center gap-2 bg-gold text-obsidian font-semibold text-xs tracking-[0.1em] uppercase px-5 py-2.5 hover:bg-gold-400 transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Driver
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-silver-600 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading...
        </div>
      ) : drivers.length === 0 ? (
        <div className="bg-navy border border-silver-700/20 p-12 text-center">
          <Car className="h-12 w-12 text-silver-700 mx-auto mb-4" />
          <p className="text-silver-600 text-sm mb-4">No drivers yet.</p>
          <Link
            href="/admin/drivers/new"
            className="inline-flex items-center gap-2 bg-gold text-obsidian font-semibold text-xs tracking-[0.1em] uppercase px-5 py-2.5"
          >
            <Plus className="h-4 w-4" /> Add First Driver
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {drivers.map((driver) => (
            <div
              key={driver.id}
              className={[
                "bg-navy border p-5 flex flex-col gap-4 transition-colors",
                driver.status === "active"
                  ? "border-silver-700/20"
                  : "border-silver-700/10 opacity-60",
              ].join(" ")}
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-cream font-medium">{driver.name}</h3>
                  <p className="text-xs text-silver-600 mt-0.5">
                    {driver.vehicle_year} {driver.vehicle_color} {driver.vehicle_make} {driver.vehicle_model}
                  </p>
                  {driver.license_plate && (
                    <p className="text-xs text-gold/70 mt-0.5">{driver.license_plate}</p>
                  )}
                </div>
                <span
                  className={[
                    "text-xs px-2 py-0.5 border",
                    driver.status === "active"
                      ? "text-green-400 border-green-500/30 bg-green-500/10"
                      : "text-silver-600 border-silver-700/30 bg-silver-700/10",
                  ].join(" ")}
                >
                  {driver.status}
                </span>
              </div>

              {/* Contact */}
              <div className="flex flex-col gap-1.5">
                <a
                  href={`tel:${driver.phone}`}
                  className="flex items-center gap-2 text-xs text-silver hover:text-cream transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-silver-600" /> {driver.phone}
                </a>
                {driver.email && (
                  <a
                    href={`mailto:${driver.email}`}
                    className="flex items-center gap-2 text-xs text-silver hover:text-cream transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5 text-silver-600" /> {driver.email}
                  </a>
                )}
              </div>

              {/* Toggle */}
              <button
                onClick={() => toggleStatus(driver)}
                disabled={togglingId === driver.id}
                className={[
                  "flex items-center gap-2 text-xs border px-3 py-2 transition-colors self-start",
                  driver.status === "active"
                    ? "text-red-400/80 border-red-500/20 hover:border-red-500/40"
                    : "text-green-400/80 border-green-500/20 hover:border-green-500/40",
                ].join(" ")}
              >
                {togglingId === driver.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : driver.status === "active" ? (
                  <XCircle className="h-3.5 w-3.5" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                Mark as {driver.status === "active" ? "Inactive" : "Active"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
