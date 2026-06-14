"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Save, Trash2, MapPin, Phone, Mail,
  Users, Luggage, Calendar, Clock, FileText, DollarSign,
  Loader2, Send, Link2, Receipt, Truck,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import { DEFAULT_QUOTE_MESSAGE } from "@/lib/quote-templates";
import type { Booking, Driver, BookingStatus } from "@/lib/supabase";

const STATUS_OPTIONS: { value: BookingStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [sendingQuote, setSendingQuote] = useState(false);
  const [quoteSent, setQuoteSent] = useState(false);
  const [quoteError, setQuoteError] = useState("");
  const [confirmUrl, setConfirmUrl] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);
  const [sendingInvoice, setSendingInvoice] = useState(false);
  const [invoiceSent, setInvoiceSent] = useState(false);
  const [dispatchEmail, setDispatchEmail] = useState("");
  const [dispatchNote, setDispatchNote] = useState("");
  const [driverPayout, setDriverPayout] = useState("");
  const [sendingDispatch, setSendingDispatch] = useState(false);
  const [dispatchSent, setDispatchSent] = useState(false);
  const [dispatchError, setDispatchError] = useState("");

  // Editable fields
  const [status, setStatus] = useState<BookingStatus>("pending");
  const [driverId, setDriverId] = useState("");
  const [price, setPrice] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [quoteMessage, setQuoteMessage] = useState(DEFAULT_QUOTE_MESSAGE);

  useEffect(() => {
    Promise.all([
      fetch(`/api/admin/bookings/${id}`).then((r) => r.json()),
      fetch("/api/admin/drivers").then((r) => r.json()),
    ]).then(([bookingData, driversData]) => {
      const b: Booking = bookingData.booking;
      setBooking(b);
      setStatus(b.status);
      setDriverId(b.driver_id ?? "");
      setPrice(b.price?.toString() ?? "");
      setAdminNotes(b.admin_notes ?? "");
      setConfirmUrl(bookingData.confirmUrl ?? "");
      setDrivers(driversData.drivers ?? []);
      const assigned = (driversData.drivers ?? []).find(
        (d: Driver) => d.id === b.driver_id
      );
      if (assigned?.email) setDispatchEmail(assigned.email);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        driver_id: driverId || null,
        price: price ? parseFloat(price) : null,
        admin_notes: adminNotes || null,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setBooking(data.booking);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!confirm("Delete this booking permanently?")) return;
    setDeleting(true);
    await fetch(`/api/admin/bookings/${id}`, { method: "DELETE" });
    router.push("/admin/bookings");
  };

  const handleSendQuote = async () => {
    const parsedPrice = parseFloat(price);
    if (!price || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setQuoteError("Enter a valid price before sending the quote.");
      return;
    }
    if (quoteMessage.trim().length < 20) {
      setQuoteError("Message must be at least 20 characters.");
      return;
    }

    setSendingQuote(true);
    setQuoteError("");

    try {
      const res = await fetch(`/api/admin/bookings/${id}/send-quote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price: parsedPrice,
          message: quoteMessage.trim(),
          driver_id: driverId || null,
          confirmBooking: false,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send quote email.");
      }

      if (data.booking) {
        setBooking(data.booking);
        setStatus(data.booking.status);
        setPrice(data.booking.price?.toString() ?? price);
      }

      setQuoteSent(true);
      setTimeout(() => setQuoteSent(false), 3500);
    } catch (err) {
      setQuoteError(
        err instanceof Error ? err.message : "Failed to send quote email."
      );
    } finally {
      setSendingQuote(false);
    }
  };

  const handleCopyConfirmLink = async () => {
    if (!confirmUrl) return;
    await navigator.clipboard.writeText(confirmUrl);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2500);
  };

  const handleSendInvoice = async () => {
    setSendingInvoice(true);
    try {
      const res = await fetch(`/api/admin/bookings/${id}/send-invoice`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send invoice.");
      setInvoiceSent(true);
      setTimeout(() => setInvoiceSent(false), 3500);
    } catch (err) {
      setQuoteError(err instanceof Error ? err.message : "Failed to send invoice.");
    } finally {
      setSendingInvoice(false);
    }
  };

  const handleSendDispatch = async () => {
    if (!dispatchEmail.trim()) {
      setDispatchError("Enter the driver or subcontractor email.");
      return;
    }

    setSendingDispatch(true);
    setDispatchError("");

    try {
      const res = await fetch(`/api/admin/bookings/${id}/dispatch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: dispatchEmail.trim(),
          dispatch_note: dispatchNote.trim() || undefined,
          driver_payout: driverPayout ? parseFloat(driverPayout) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send dispatch.");
      setDispatchSent(true);
      setTimeout(() => setDispatchSent(false), 3500);
    } catch (err) {
      setDispatchError(err instanceof Error ? err.message : "Failed to send dispatch.");
    } finally {
      setSendingDispatch(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center gap-2 text-silver-600">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading...
      </div>
    );
  }
  if (!booking) {
    return <div className="p-8 text-red-400">Booking not found.</div>;
  }

  return (
    <div className="p-8 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1.5 text-silver-600 hover:text-cream transition-colors text-sm"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <div>
            <h1 className="font-heading text-2xl font-light text-cream">{booking.name}</h1>
            <p className="text-silver-600 text-xs mt-0.5">
              Booking #{booking.id.slice(0, 8).toUpperCase()} &bull;{" "}
              {new Date(booking.created_at).toLocaleDateString("en-US", {
                month: "short", day: "numeric", year: "numeric",
              })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-1.5 text-xs text-red-400/70 hover:text-red-400 transition-colors border border-red-500/20 hover:border-red-500/40 px-3 py-2"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-gold text-obsidian font-semibold text-xs tracking-[0.1em] uppercase px-5 py-2.5 hover:bg-gold-400 transition-colors disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {saved ? "Saved!" : "Save Changes"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — Customer + Trip */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Customer Info */}
          <div className="bg-navy border border-silver-700/20 p-6">
            <h2 className="text-xs tracking-[0.15em] uppercase text-gold font-medium mb-4">
              Customer Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: Phone, label: "Phone", value: booking.phone, href: `tel:${booking.phone}` },
                { icon: Mail, label: "Email", value: booking.email, href: `mailto:${booking.email}` },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-start gap-3">
                    <Icon className="h-4 w-4 text-gold/60 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-silver-600 uppercase tracking-wider mb-0.5">{item.label}</p>
                      <a href={item.href} className="text-sm text-cream hover:text-gold transition-colors">
                        {item.value}
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Trip Details */}
          <div className="bg-navy border border-silver-700/20 p-6">
            <h2 className="text-xs tracking-[0.15em] uppercase text-gold font-medium mb-4">
              Trip Details
            </h2>
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-green-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-silver-600 uppercase tracking-wider mb-0.5">Pickup</p>
                  <p className="text-sm text-cream">{booking.pickup_address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-red-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-silver-600 uppercase tracking-wider mb-0.5">Drop-off</p>
                  <p className="text-sm text-cream">{booking.dropoff_address}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-silver-700/20">
                {[
                  { icon: Calendar, label: "Date", value: booking.date },
                  { icon: Clock, label: "Time", value: booking.time },
                  { icon: Users, label: "Passengers", value: `${booking.passengers} PAX` },
                  { icon: Luggage, label: "Bags", value: `${booking.bags} bags` },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-start gap-2">
                      <Icon className="h-3.5 w-3.5 text-gold/60 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-silver-600 uppercase tracking-wider mb-0.5">{item.label}</p>
                        <p className="text-sm text-cream">{item.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              {(booking.vehicle_type ||
                booking.distance_miles ||
                booking.estimated_price_low) && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 border-t border-silver-700/20">
                  {booking.vehicle_type && (
                    <div>
                      <p className="text-xs text-silver-600 uppercase tracking-wider mb-0.5">
                        Vehicle
                      </p>
                      <p className="text-sm text-cream capitalize">
                        {booking.vehicle_type}
                      </p>
                    </div>
                  )}
                  {booking.distance_miles != null && (
                    <div>
                      <p className="text-xs text-silver-600 uppercase tracking-wider mb-0.5">
                        Distance
                      </p>
                      <p className="text-sm text-cream">
                        {booking.distance_miles} mi
                      </p>
                    </div>
                  )}
                  {booking.duration_minutes != null && (
                    <div>
                      <p className="text-xs text-silver-600 uppercase tracking-wider mb-0.5">
                        Est. Time
                      </p>
                      <p className="text-sm text-cream">
                        {booking.duration_minutes} min
                      </p>
                    </div>
                  )}
                  {booking.estimated_price_low != null &&
                    booking.estimated_price_high != null && (
                      <div className="sm:col-span-3">
                        <p className="text-xs text-silver-600 uppercase tracking-wider mb-0.5">
                          Customer Est. Range
                        </p>
                        <p className="text-sm text-gold">
                          ${booking.estimated_price_low} – $
                          {booking.estimated_price_high}
                        </p>
                      </div>
                    )}
                </div>
              )}
              {booking.notes && (
                <div className="flex items-start gap-3 pt-2 border-t border-silver-700/20">
                  <FileText className="h-4 w-4 text-silver-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-silver-600 uppercase tracking-wider mb-0.5">Customer Notes</p>
                    <p className="text-sm text-silver">{booking.notes}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right — Dispatch Controls */}
        <div className="flex flex-col gap-4">
          {/* Current Status */}
          <div className="bg-navy border border-silver-700/20 p-5">
            <p className="text-xs tracking-[0.15em] uppercase text-silver-600 mb-3">Current Status</p>
            <StatusBadge status={booking.status} />
          </div>

          {/* Edit Controls */}
          <div className="bg-navy border border-gold/15 p-5 flex flex-col gap-4">
            <h2 className="text-xs tracking-[0.15em] uppercase text-gold font-medium">
              Dispatch Controls
            </h2>

            {/* Status */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-silver-600 uppercase tracking-wider">Update Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as BookingStatus)}
                className="w-full bg-obsidian border border-silver-700/30 text-cream px-3 py-2.5 text-sm focus:outline-none focus:border-gold/50 transition-colors"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-navy-700">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Driver */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-silver-600 uppercase tracking-wider">Assign Driver</label>
              <select
                value={driverId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setDriverId(nextId);
                  const selected = drivers.find((d) => d.id === nextId);
                  if (selected?.email) setDispatchEmail(selected.email);
                }}
                className="w-full bg-obsidian border border-silver-700/30 text-cream px-3 py-2.5 text-sm focus:outline-none focus:border-gold/50 transition-colors"
              >
                <option value="" className="bg-navy-700">— Unassigned —</option>
                {drivers
                  .filter((d) => d.status === "active")
                  .map((driver) => (
                    <option key={driver.id} value={driver.id} className="bg-navy-700">
                      {driver.name} — {driver.vehicle_make} {driver.vehicle_model}
                    </option>
                  ))}
              </select>
            </div>

            {/* Price */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-silver-600 uppercase tracking-wider">
                Quote Price (USD)
              </label>
              <p className="text-[11px] text-silver-600 leading-relaxed">
                Enter the total price here — it appears automatically in the customer email.
              </p>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-silver-600 pointer-events-none" />
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  className="w-full bg-obsidian border border-silver-700/30 text-cream pl-8 pr-3 py-2.5 text-sm focus:outline-none focus:border-gold/50 transition-colors"
                />
              </div>
            </div>

            {/* Admin Notes */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-silver-600 uppercase tracking-wider">Admin Notes</label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                placeholder="Internal notes..."
                className="w-full bg-obsidian border border-silver-700/30 text-cream px-3 py-2.5 text-sm focus:outline-none focus:border-gold/50 transition-colors resize-none"
              />
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-gold text-obsidian font-semibold text-xs tracking-[0.1em] uppercase py-3 hover:bg-gold-400 transition-colors disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              {saved ? "Saved!" : "Save Changes"}
            </button>
          </div>

          {/* Send Quote Email */}
          <div className="bg-navy border border-gold/25 p-5 flex flex-col gap-4">
            <div>
              <h2 className="text-xs tracking-[0.15em] uppercase text-gold font-medium">
                Send Quote to Customer
              </h2>
              <p className="text-silver-600 text-xs mt-1.5 leading-relaxed">
                Sends branded quote email with a secure confirmation link. Customer confirms online, then receives invoice automatically.
              </p>
            </div>

            <div className="rounded border border-gold/20 bg-obsidian/60 px-3 py-2.5">
              <p className="text-[11px] text-silver-600 uppercase tracking-wider mb-1">
                Price in email
              </p>
              <p className="text-lg text-gold font-light">
                {price && !Number.isNaN(parseFloat(price))
                  ? new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "USD",
                    }).format(parseFloat(price))
                  : "— Enter price above —"}
              </p>
            </div>

            {!driverId && (
              <p className="text-[11px] text-amber-400/90 leading-relaxed">
                Assign a driver above to include chauffeur name, vehicle, and license plate in the email.
              </p>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-silver-600 uppercase tracking-wider">
                Personal Message
              </label>
              <p className="text-[11px] text-silver-600 leading-relaxed">
                Write your greeting here only — price, customer info, trip, and driver details are added automatically.
              </p>
              <textarea
                value={quoteMessage}
                onChange={(e) => setQuoteMessage(e.target.value)}
                rows={7}
                className="w-full bg-obsidian border border-silver-700/30 text-cream px-3 py-2.5 text-sm focus:outline-none focus:border-gold/50 transition-colors resize-none leading-relaxed"
              />
              <button
                type="button"
                onClick={() => setQuoteMessage(DEFAULT_QUOTE_MESSAGE)}
                className="self-start text-xs text-silver-600 hover:text-gold transition-colors"
              >
                Reset to default template
              </button>
            </div>

            {quoteError && (
              <p className="text-xs text-red-400 leading-relaxed">{quoteError}</p>
            )}

            <button
              onClick={handleSendQuote}
              disabled={sendingQuote}
              className="w-full flex items-center justify-center gap-2 border border-gold/40 text-gold font-semibold text-xs tracking-[0.1em] uppercase py-3 hover:bg-gold/10 transition-colors disabled:opacity-60"
            >
              {sendingQuote ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              {quoteSent ? "Quote Sent!" : "Send Branded Quote Email"}
            </button>

            {confirmUrl && (
              <button
                type="button"
                onClick={handleCopyConfirmLink}
                className="w-full flex items-center justify-center gap-2 text-xs text-silver-600 hover:text-gold transition-colors border border-silver-700/30 py-2.5"
              >
                <Link2 className="h-3.5 w-3.5" />
                {linkCopied ? "Link Copied!" : "Copy Customer Confirm Link"}
              </button>
            )}
          </div>

          {/* Send Invoice manually */}
          <div className="bg-navy border border-silver-700/20 p-5 flex flex-col gap-3">
            <div>
              <h2 className="text-xs tracking-[0.15em] uppercase text-gold font-medium flex items-center gap-2">
                <Receipt className="h-3.5 w-3.5" /> Billing / Invoice
              </h2>
              <p className="text-silver-600 text-xs mt-1.5 leading-relaxed">
                Normally sent automatically when customer confirms online. Resend manually if needed.
              </p>
            </div>
            <button
              onClick={handleSendInvoice}
              disabled={sendingInvoice || !price}
              className="w-full flex items-center justify-center gap-2 border border-silver-700/30 text-cream text-xs tracking-[0.1em] uppercase py-3 hover:border-gold/40 transition-colors disabled:opacity-60"
            >
              {sendingInvoice ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Receipt className="h-3.5 w-3.5" />
              )}
              {invoiceSent ? "Invoice Sent!" : "Send Invoice to Customer"}
            </button>
          </div>

          {/* Dispatch to driver / subcontractor */}
          <div className="bg-navy border border-silver-700/20 p-5 flex flex-col gap-4">
            <div>
              <h2 className="text-xs tracking-[0.15em] uppercase text-gold font-medium flex items-center gap-2">
                <Truck className="h-3.5 w-3.5" /> Dispatch Job to Driver
              </h2>
              <p className="text-silver-600 text-xs mt-1.5 leading-relaxed">
                Send a readable job sheet to your driver or subcontractor — customer contact, pickup, drop-off, notes.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-silver-600 uppercase tracking-wider">
                Driver / Subcontractor Email
              </label>
              <input
                type="email"
                value={dispatchEmail}
                onChange={(e) => setDispatchEmail(e.target.value)}
                placeholder="driver@email.com"
                className="w-full bg-obsidian border border-silver-700/30 text-cream px-3 py-2.5 text-sm focus:outline-none focus:border-gold/50 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-silver-600 uppercase tracking-wider">
                Driver Payout (optional)
              </label>
              <input
                type="number"
                value={driverPayout}
                onChange={(e) => setDriverPayout(e.target.value)}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="w-full bg-obsidian border border-silver-700/30 text-cream px-3 py-2.5 text-sm focus:outline-none focus:border-gold/50 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-silver-600 uppercase tracking-wider">
                Note to Driver
              </label>
              <textarea
                value={dispatchNote}
                onChange={(e) => setDispatchNote(e.target.value)}
                rows={3}
                placeholder="Gate info, flight number, special instructions..."
                className="w-full bg-obsidian border border-silver-700/30 text-cream px-3 py-2.5 text-sm focus:outline-none focus:border-gold/50 transition-colors resize-none"
              />
            </div>

            {dispatchError && (
              <p className="text-xs text-red-400">{dispatchError}</p>
            )}

            <button
              onClick={handleSendDispatch}
              disabled={sendingDispatch}
              className="w-full flex items-center justify-center gap-2 border border-silver-700/30 text-cream text-xs tracking-[0.1em] uppercase py-3 hover:border-gold/40 transition-colors disabled:opacity-60"
            >
              {sendingDispatch ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Truck className="h-3.5 w-3.5" />
              )}
              {dispatchSent ? "Dispatch Sent!" : "Send Job Sheet Email"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
