-- HYCOTEX NIGERIA LIMITED — Migration 003: Stock Movements, Product Image Storage, Public Enquiry RPC & Staff Role Policies
-- Safe to re-run (idempotent). Does not modify 001 or 002.

-- 1. Stock movements table for incoming/outgoing/adjustment tracking
create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  movement_type text not null check (movement_type in ('IN', 'OUT', 'ADJUSTMENT')),
  quantity_delta integer not null,
  reason text,
  reference text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_stock_movements_product on public.stock_movements(product_id, created_at desc);

alter table public.stock_movements enable row level security;

drop policy if exists "Staff can manage stock movements" on public.stock_movements;
create policy "Staff can manage stock movements" on public.stock_movements
  for all using (public.is_hycotex_staff()) with check (public.is_hycotex_staff());

-- 2. Owner-only profile management (role assignment & activation)
create or replace function public.is_hycotex_owner()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'owner' and is_active = true
  );
$$;

drop policy if exists "Owner can update profiles" on public.profiles;
create policy "Owner can update profiles" on public.profiles
  for update using (public.is_hycotex_owner()) with check (public.is_hycotex_owner());

-- 3. Safe public enquiry submission RPC (allows anon visitors to submit enquiries without exposing SELECT on enquiries)
create or replace function public.submit_public_enquiry(
  p_full_name text,
  p_email text,
  p_phone text,
  p_delivery_location text,
  p_company_name text default null,
  p_preferred_contact text default 'WhatsApp',
  p_additional_requirements text default null,
  p_items jsonb default '[]'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_enquiry_id uuid;
  v_item jsonb;
begin
  insert into public.enquiries (
    full_name,
    company_name,
    email,
    phone,
    delivery_location,
    preferred_contact,
    additional_requirements,
    source,
    status
  ) values (
    p_full_name,
    nullif(trim(coalesce(p_company_name, '')), ''),
    p_email,
    p_phone,
    p_delivery_location,
    case when p_preferred_contact in ('WhatsApp', 'Email', 'Phone call') then p_preferred_contact else 'WhatsApp' end,
    nullif(trim(coalesce(p_additional_requirements, '')), ''),
    'website',
    'New'
  )
  returning id into v_enquiry_id;

  for v_item in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb))
  loop
    insert into public.enquiry_items (enquiry_id, product_name, category_name, quantity)
    values (
      v_enquiry_id,
      coalesce(v_item ->> 'product_name', 'Equipment'),
      v_item ->> 'category_name',
      greatest(1, coalesce((v_item ->> 'quantity')::integer, 1))
    );
  end loop;

  return v_enquiry_id;
end;
$$;

grant execute on function public.submit_public_enquiry(text, text, text, text, text, text, text, jsonb) to anon, authenticated;

-- 4. Product Image Storage bucket & policies
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "Staff can upload product images" on storage.objects;
create policy "Staff can upload product images" on storage.objects
  for insert with check (bucket_id = 'product-images' and public.is_hycotex_staff());

drop policy if exists "Staff can update product images" on storage.objects;
create policy "Staff can update product images" on storage.objects
  for update using (bucket_id = 'product-images' and public.is_hycotex_staff());

drop policy if exists "Staff can delete product images" on storage.objects;
create policy "Staff can delete product images" on storage.objects
  for delete using (bucket_id = 'product-images' and public.is_hycotex_staff());
