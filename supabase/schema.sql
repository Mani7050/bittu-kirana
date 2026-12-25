-- Run this SQL in your Supabase Dashboard -> SQL Editor
-- Project: bittu-kirana

create table if not exists public.products (
  id text primary key,
  name text not null,
  unit text not null,
  price integer not null,
  mrp integer not null,
  category text not null,
  rating numeric(2,1) not null default 4.8,
  reviews integer not null default 0,
  description text not null default '',
  section text,
  variants jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  email text primary key,
  name text not null,
  phone text,
  active_address text,
  payment_method text not null default 'upi',
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null,
  customer_name text not null,
  customer_email text,
  customer_phone text,
  fulfillment text not null,
  address text not null,
  note text,
  item_count integer not null,
  subtotal integer not null,
  delivery_fee integer not null,
  total integer not null,
  items jsonb not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.products enable row level security;
alter table public.profiles enable row level security;
alter table public.orders enable row level security;

-- Public read access for products catalog
drop policy if exists "Public read products" on public.products;
create policy "Public read products"
  on public.products for select
  using (true);

-- Customer profile upsert/read
drop policy if exists "Allow customer profile upsert" on public.profiles;
create policy "Allow customer profile upsert"
  on public.profiles for all
  using (true)
  with check (true);

-- Customer order insert/read
drop policy if exists "Allow order insert and read" on public.orders;
create policy "Allow order insert and read"
  on public.orders for all
  using (true)
  with check (true);
