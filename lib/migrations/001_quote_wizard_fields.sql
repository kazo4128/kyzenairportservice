-- Run in Supabase SQL Editor if bookings table already exists
alter table bookings add column if not exists vehicle_type text;
alter table bookings add column if not exists distance_miles numeric(8,2);
alter table bookings add column if not exists duration_minutes integer;
alter table bookings add column if not exists estimated_price_low numeric(10,2);
alter table bookings add column if not exists estimated_price_high numeric(10,2);
alter table bookings add column if not exists track_bookings_opt_in boolean default false;
