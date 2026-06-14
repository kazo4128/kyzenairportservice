-- ============================================================
-- Kyzen Airport Service — Supabase Schema
-- Run this in the Supabase SQL Editor (supabase.com → your project → SQL Editor)
-- ============================================================

-- Drivers table
create table if not exists drivers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  name text not null,
  phone text not null,
  email text,
  vehicle_make text not null,
  vehicle_model text not null,
  vehicle_year text,
  vehicle_color text,
  license_plate text,
  status text not null default 'active' check (status in ('active', 'inactive'))
);

-- Bookings table
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  name text not null,
  email text not null,
  phone text not null,
  pickup_address text not null,
  dropoff_address text not null,
  date text not null,
  time text not null,
  passengers text not null,
  bags text not null,
  notes text,
  driver_id uuid references drivers(id) on delete set null,
  price numeric(10,2),
  admin_notes text,
  vehicle_type text,
  distance_miles numeric(8,2),
  duration_minutes integer,
  estimated_price_low numeric(10,2),
  estimated_price_high numeric(10,2),
  track_bookings_opt_in boolean default false
);

-- Index for faster queries
create index if not exists bookings_status_idx on bookings(status);
create index if not exists bookings_date_idx on bookings(date);
create index if not exists bookings_created_at_idx on bookings(created_at desc);

-- Enable Row Level Security (RLS) — only server-side service key can access
alter table drivers enable row level security;
alter table bookings enable row level security;

-- No public access (admin API uses service role key which bypasses RLS)
-- This ensures the database is only accessible via your server, not directly from browsers
