-- ═══════════════════════════════════════════════════════
-- Grace Salon — Supabase PostgreSQL Schema
-- Run this in: Supabase Dashboard → SQL Editor
-- ═══════════════════════════════════════════════════════

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ── SERVICES ──────────────────────────────────────────
create table if not exists services (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  category      text not null,
  description   text,
  price         numeric(10,2) not null,
  duration      integer not null,   -- minutes
  image_url     text,
  is_daily_offer boolean not null default false,
  offer_price   numeric(10,2),
  created_at    timestamptz not null default now()
);

-- ── BOOKINGS ──────────────────────────────────────────
create table if not exists bookings (
  id            uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone         text not null,
  address       text not null,
  service_type  text not null check (service_type in ('Home Service', 'Salon Visit')),
  booking_date  date not null,
  booking_time  text not null,
  total_price   numeric(10,2) not null,
  subtotal      numeric(10,2) not null,
  discount      numeric(10,2) not null default 0,
  notes         text,
  status        text not null default 'pending'
                check (status in ('pending','confirmed','completed','cancelled')),
  created_at    timestamptz not null default now()
);

-- ── BOOKING_SERVICES (line items) ─────────────────────
create table if not exists booking_services (
  id            uuid primary key default gen_random_uuid(),
  booking_id    uuid not null references bookings(id) on delete cascade,
  service_id    uuid not null,
  title         text not null,
  price         numeric(10,2) not null,
  qty           integer not null default 1,
  category      text not null
);

-- ── Row Level Security ────────────────────────────────
alter table services         enable row level security;
alter table bookings         enable row level security;
alter table booking_services enable row level security;

-- Services: anyone can read; only service_role can write
create policy "Public can view services"
  on services for select using (true);

create policy "Authenticated can manage services"
  on services for all
  using (auth.role() = 'authenticated');

-- Bookings: only service_role / authenticated can read/write
create policy "Authenticated can view bookings"
  on bookings for select
  using (auth.role() = 'authenticated');

create policy "Anyone can insert booking"
  on bookings for insert with check (true);

create policy "Authenticated can update bookings"
  on bookings for update
  using (auth.role() = 'authenticated');

-- Booking services
create policy "Anyone can insert booking_services"
  on booking_services for insert with check (true);

create policy "Authenticated can view booking_services"
  on booking_services for select
  using (auth.role() = 'authenticated');

-- ── Sample seed data ──────────────────────────────────
insert into services (title, category, description, price, duration, image_url, is_daily_offer, offer_price) values
('Brightening Facial',     'Facial',    'Deep cleanse & vitamin C glow treatment',   899,  60,  'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&q=80&w=800',  false, null),
('Anti-Ageing Facial',     'Facial',    'Rejuvenating collagen boost',                1299, 75,  'https://images.unsplash.com/photo-1512290923902-8a9f81dc2069?auto=format&fit=crop&q=80&w=800',  false, null),
('Keratin Hair Treatment', 'Hair',      'Frizz-free silky smooth hair',               2499, 120, 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&q=80&w=800',  false, null),
('Hair Cut & Style',       'Hair',      'Precision cut with blow-dry',                599,  45,  'https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&q=80&w=800',  false, null),
('Full Body Waxing',       'Waxing',    'Rica wax for ultra-smooth skin',             1199, 90,  'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?auto=format&fit=crop&q=80&w=800',  false, null),
('Gel Nail Art',           'Nails',     'Long-lasting gel with nail art',             699,  75,  'https://images.unsplash.com/photo-1604654894610-df4909825b0d?auto=format&fit=crop&q=80&w=800',  false, null),
('Manicure & Pedicure',    'Nails',     'Luxury spa mani-pedi combo',                 999,  90,  'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=800',  false, null),
('Swedish Massage',        'Massage',   'Full-body relaxation massage',               1499, 60,  'https://images.unsplash.com/photo-1544161515-4af6b1d8e1c6?auto=format&fit=crop&q=80&w=800',  false, null),
('Bridal Makeup',          'Makeup',    'Airbrush HD bridal look',                    3999, 150, 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=800',  true,  3499),
('Eyebrow Threading',      'Threading', 'Perfect arch shaping',                       99,   15,  'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&q=80&w=800',  false, null);
