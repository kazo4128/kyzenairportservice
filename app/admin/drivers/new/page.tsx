"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save } from "lucide-react";

interface DriverForm {
  name: string;
  phone: string;
  email: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: string;
  vehicle_color: string;
  license_plate: string;
}

const EMPTY: DriverForm = {
  name: "",
  phone: "",
  email: "",
  vehicle_make: "",
  vehicle_model: "",
  vehicle_year: "",
  vehicle_color: "",
  license_plate: "",
};

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs text-silver-600 uppercase tracking-wider">
        {label}
        {required && <span className="text-gold ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  "w-full bg-obsidian border border-silver-700/30 text-cream placeholder:text-silver-700 px-3 py-2.5 text-sm focus:outline-none focus:border-gold/50 transition-colors";

export default function NewDriverPage() {
  const router = useRouter();
  const [form, setForm] = useState<DriverForm>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (field: keyof DriverForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.vehicle_make || !form.vehicle_model) {
      setError("Please fill in all required fields.");
      return;
    }
    setSaving(true);
    setError("");
    const res = await fetch("/api/admin/drivers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, status: "active" }),
    });
    if (res.ok) {
      router.push("/admin/drivers");
    } else {
      const data = await res.json();
      setError(data.error ?? "Failed to add driver.");
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-silver-600 hover:text-cream transition-colors text-sm"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <h1 className="font-heading text-2xl font-light text-cream">Add New Driver</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-navy border border-silver-700/20 p-6 flex flex-col gap-8">
        {/* Personal Info */}
        <section className="flex flex-col gap-4">
          <h2 className="text-xs tracking-[0.15em] uppercase text-gold font-medium border-b border-gold/10 pb-2">
            Personal Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Full Name" required>
              <input
                type="text"
                value={form.name}
                onChange={update("name")}
                placeholder="John Smith"
                required
                className={inputCls}
              />
            </Field>
            <Field label="Phone" required>
              <input
                type="tel"
                value={form.phone}
                onChange={update("phone")}
                placeholder="+1 (555) 000-0000"
                required
                className={inputCls}
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                value={form.email}
                onChange={update("email")}
                placeholder="john@example.com"
                className={inputCls}
              />
            </Field>
          </div>
        </section>

        {/* Vehicle Info */}
        <section className="flex flex-col gap-4">
          <h2 className="text-xs tracking-[0.15em] uppercase text-gold font-medium border-b border-gold/10 pb-2">
            Vehicle Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Make" required>
              <input
                type="text"
                value={form.vehicle_make}
                onChange={update("vehicle_make")}
                placeholder="Cadillac"
                required
                className={inputCls}
              />
            </Field>
            <Field label="Model" required>
              <input
                type="text"
                value={form.vehicle_model}
                onChange={update("vehicle_model")}
                placeholder="Escalade"
                required
                className={inputCls}
              />
            </Field>
            <Field label="Year">
              <input
                type="text"
                value={form.vehicle_year}
                onChange={update("vehicle_year")}
                placeholder="2024"
                className={inputCls}
              />
            </Field>
            <Field label="Color">
              <input
                type="text"
                value={form.vehicle_color}
                onChange={update("vehicle_color")}
                placeholder="Black"
                className={inputCls}
              />
            </Field>
            <Field label="License Plate">
              <input
                type="text"
                value={form.license_plate}
                onChange={update("license_plate")}
                placeholder="ABC-1234"
                className={inputCls}
              />
            </Field>
          </div>
        </section>

        {error && (
          <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 px-4 py-2.5">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="self-start flex items-center gap-2 bg-gold text-obsidian font-semibold text-xs tracking-[0.1em] uppercase px-8 py-3 hover:bg-gold-400 transition-colors disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving..." : "Add Driver"}
        </button>
      </form>
    </div>
  );
}
