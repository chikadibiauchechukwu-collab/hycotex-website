-- HYCOTEX NIGERIA LIMITED — Phase 2.3 Admin & Business Control Centre Schema
-- Run this migration in your Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. PROFILES (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text unique not null,
  role text not null check (role in ('owner', 'admin', 'sales', 'inventory')) default 'sales',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. PRODUCTS
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text unique,
  slug text unique not null,
  name text not null,
  category_id uuid references public.categories(id) on delete set null,
  brand text,
  model_number text,
  description text,
  specifications jsonb not null default '[]'::jsonb,
  image_url text,
  selling_price_ngn numeric(14, 2),
  procurement_cost_ngn numeric(14, 2),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. SUPPLIERS
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_person text,
  phone text,
  email text,
  location text,
  equipment_categories text[] not null default '{}',
  verification_status text not null check (verification_status in ('verified', 'pending', 'unverified')) default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. INVENTORY
create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null unique references public.products(id) on delete cascade,
  supplier_id uuid references public.suppliers(id) on delete set null,
  availability_status text not null check (availability_status in ('IN_STOCK', 'AVAILABLE_ON_REQUEST', 'SOURCING_REQUIRED')) default 'SOURCING_REQUIRED',
  available_quantity integer not null default 0 check (available_quantity >= 0),
  minimum_threshold integer not null default 1 check (minimum_threshold >= 0),
  last_updated_at timestamptz not null default now()
);

-- 6. CUSTOMERS
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  company_name text,
  email text,
  phone text,
  whatsapp text,
  location text,
  category text check (category in (
    'Oil and gas',
    'Construction',
    'Manufacturing and factories',
    'Hotels and commercial buildings',
    'Small businesses',
    'Individuals',
    'Government agencies'
  )),
  follow_up_status text not null default 'active',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. ENQUIRIES
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  full_name text not null,
  company_name text,
  email text not null,
  phone text not null,
  delivery_location text not null,
  preferred_contact text not null check (preferred_contact in ('WhatsApp', 'Email', 'Phone call')) default 'WhatsApp',
  additional_requirements text,
  source text not null default 'website',
  status text not null check (status in (
    'New',
    'Contacted',
    'Under Review',
    'Quotation Prepared',
    'Awaiting Customer',
    'Converted',
    'Declined'
  )) default 'New',
  assigned_to uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. ENQUIRY ITEMS
create table if not exists public.enquiry_items (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  category_name text,
  quantity integer not null check (quantity > 0)
);

-- 9. QUOTATIONS
create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  quote_number text unique not null,
  enquiry_id uuid references public.enquiries(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  delivery_charge_ngn numeric(14, 2) not null default 0,
  installation_charge_ngn numeric(14, 2) not null default 0,
  total_amount_ngn numeric(14, 2) not null default 0,
  validity_days integer not null default 14,
  terms_and_conditions text,
  status text not null check (status in ('Draft', 'Sent', 'Accepted', 'Expired', 'Declined')) default 'Draft',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. QUOTATION ITEMS
create table if not exists public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotations(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price_ngn numeric(14, 2) not null check (unit_price_ngn >= 0),
  procurement_cost_ngn numeric(14, 2) check (procurement_cost_ngn >= 0)
);

-- 11. ORDERS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  quotation_id uuid references public.quotations(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  total_amount_ngn numeric(14, 2) not null default 0,
  status text not null check (status in ('Confirmed', 'Procurement', 'In Transit', 'Delivered', 'Cancelled')) default 'Confirmed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. ORDER ITEMS
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price_ngn numeric(14, 2) not null check (unit_price_ngn >= 0),
  procurement_cost_ngn numeric(14, 2) check (procurement_cost_ngn >= 0)
);

-- 13. PAYMENTS
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  amount_ngn numeric(14, 2) not null check (amount_ngn > 0),
  payment_method text not null,
  reference text,
  paid_at timestamptz not null default now(),
  recorded_by uuid references public.profiles(id) on delete set null
);

-- 14. ACTIVITY LOGS
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- INDEXES
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_enquiries_status on public.enquiries(status);
create index if not exists idx_quotations_status on public.quotations(status);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_activity_logs_created on public.activity_logs(created_at desc);

-- ROW LEVEL SECURITY (RLS)
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.suppliers enable row level security;
alter table public.inventory enable row level security;
alter table public.customers enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_items enable row level security;
alter table public.quotations enable row level security;
alter table public.quotation_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.activity_logs enable row level security;

-- Helper function: check if current user is an active HYCOTEX staff member
create or replace function public.is_hycotex_staff()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and is_active = true
  );
$$;

-- Idempotent RLS policies

drop policy if exists "Staff can read profiles" on public.profiles;
create policy "Staff can read profiles" on public.profiles
  for select using (public.is_hycotex_staff());

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories
  for select using (true);

drop policy if exists "Staff can manage categories" on public.categories;
create policy "Staff can manage categories" on public.categories
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products
  for select using (is_active = true);

drop policy if exists "Staff can manage products" on public.products;
create policy "Staff can manage products" on public.products
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

drop policy if exists "Staff can manage inventory" on public.inventory;
create policy "Staff can manage inventory" on public.inventory
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

drop policy if exists "Staff can manage customers" on public.customers;
create policy "Staff can manage customers" on public.customers
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

drop policy if exists "Staff can manage suppliers" on public.suppliers;
create policy "Staff can manage suppliers" on public.suppliers
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

drop policy if exists "Staff can manage business tables" on public.enquiries;
create policy "Staff can manage business tables" on public.enquiries
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

drop policy if exists "Staff can manage enquiry items" on public.enquiry_items;
create policy "Staff can manage enquiry items" on public.enquiry_items
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

drop policy if exists "Staff can manage quotations" on public.quotations;
create policy "Staff can manage quotations" on public.quotations
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

drop policy if exists "Staff can manage quotation items" on public.quotation_items;
create policy "Staff can manage quotation items" on public.quotation_items
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

drop policy if exists "Staff can manage orders" on public.orders;
create policy "Staff can manage orders" on public.orders
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

drop policy if exists "Staff can manage order items" on public.order_items;
create policy "Staff can manage order items" on public.order_items
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

drop policy if exists "Staff can manage payments" on public.payments;
create policy "Staff can manage payments" on public.payments
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

drop policy if exists "Staff can read activity logs" on public.activity_logs;
create policy "Staff can read activity logs" on public.activity_logs
  for select using (public.is_hycotex_staff());
