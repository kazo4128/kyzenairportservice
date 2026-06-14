"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Loader2, Lock, User, AlertTriangle, Car } from "lucide-react";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      username,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid username or password.");
      setLoading(false);
    } else {
      window.location.href = "/admin";
    }
  };

  return (
    <div className="min-h-screen bg-obsidian flex items-center justify-center px-4">
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: "radial-gradient(circle at 50% 40%, #c9a96e, transparent 60%)" }}
        aria-hidden="true"
      />

      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 border border-gold/30 bg-gold/5 mb-4">
            <Car className="h-6 w-6 text-gold" />
          </div>
          <h1 className="font-heading text-3xl font-light tracking-[0.2em] text-cream">
            KYZEN
          </h1>
          <p className="text-xs tracking-[0.2em] uppercase text-gold/70 mt-1">
            Admin Panel
          </p>
        </div>

        <div className="glass border border-gold/10 p-8 relative">
          <div className="absolute top-0 left-0 w-10 h-10 border-t border-l border-gold/30" aria-hidden="true" />
          <div className="absolute bottom-0 right-0 w-10 h-10 border-b border-r border-gold/30" aria-hidden="true" />

          <h2 className="font-heading text-xl font-light text-cream mb-6">
            Sign In
          </h2>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-5">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs tracking-[0.1em] uppercase text-silver-400 font-medium">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-silver-600 pointer-events-none" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                  placeholder="adminkyzen"
                  className="w-full bg-navy-800/60 border border-silver-700/30 text-cream placeholder:text-silver-700 pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-gold/60 hover:border-silver-700/50 transition-all"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs tracking-[0.1em] uppercase text-silver-400 font-medium">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-silver-600 pointer-events-none" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full bg-navy-800/60 border border-silver-700/30 text-cream placeholder:text-silver-700 pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-gold/60 hover:border-silver-700/50 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full bg-gold text-obsidian font-semibold text-sm tracking-[0.12em] uppercase py-3.5 hover:bg-gold-400 transition-colors duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-silver-700 text-xs mt-6">
          Kyzen Airport Service &mdash; Restricted Access
        </p>
      </div>
    </div>
  );
}
