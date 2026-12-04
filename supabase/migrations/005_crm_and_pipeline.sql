-- HYCOTEX NIGERIA LIMITED — Migration 005: CRM Communications & Sales Pipeline
-- Safe to re-run (idempotent). Does not modify 001–004.

-- 1. Customer communication history (WhatsApp, Email, Phone logs)
create table if not exists public.customer_communications (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  channel text not null check (channel in ('WhatsApp', 'Email', 'Phone')),
  direction text not null check (direction in ('Outbound', 'Inbound')) default 'Outbound',
  subject text,
  message_summary text not null,
  logged_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_customer_comms_customer on public.customer_communications(customer_id, created_at desc);

alter table public.customer_communications enable row level security;

drop policy if exists "Staff can manage customer communications" on public.customer_communications;
create policy "Staff can manage customer communications" on public.customer_communications
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

-- 2. Sales pipeline deals
create table if not exists public.sales_deals (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  enquiry_id uuid references public.enquiries(id) on delete set null,
  quotation_id uuid references public.quotations(id) on delete set null,
  title text not null,
  stage text not null check (stage in (
    'New enquiry',
    'Contacted',
    'Qualified',
    'Quotation sent',
    'Negotiation',
    'Order confirmed',
    'Completed',
    'Lost'
  )) default 'New enquiry',
  estimated_value_ngn numeric(14, 2),
  next_follow_up_at timestamptz,
  assigned_to uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_sales_deals_stage on public.sales_deals(stage, created_at desc);

alter table public.sales_deals enable row level security;

drop policy if exists "Staff can manage sales deals" on public.sales_deals;
create policy "Staff can manage sales deals" on public.sales_deals
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());
