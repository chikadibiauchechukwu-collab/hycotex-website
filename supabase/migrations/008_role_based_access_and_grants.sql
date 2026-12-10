-- HYCOTEX NIGERIA LIMITED — Migration 008:
-- Role-based access control + explicit table grants.
--
-- Why this migration exists
-- --------------------------
-- Migrations 001–007 granted every active staff member (`is_hycotex_staff()`)
-- full read/write access to every business table. That means a `sales` account
-- could edit inventory and an `inventory` account could read and rewrite
-- quotations, orders, payments and customer records.
--
-- This migration keeps the owner/admin role unrestricted but scopes the
-- commercial and operations roles to the areas they actually work in, and
-- adds the explicit table GRANTs the tables need for `authenticated` staff
-- (and read-only public access to the catalogue). RLS is still the boundary:
-- no policy ever allows `anon` to read enquiries, customers, orders, etc.
--
-- Safe to re-run (idempotent). Does not modify data.

-- 1. Harden the staff helper (fully qualified + locked search_path).
create or replace function public.is_hycotex_staff()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and is_active = true
  );
$$;

-- 2. Role helper used by the scoped policies below.
create or replace function public.has_hycotex_role(allowed_roles text[])
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and is_active = true
      and role = any (allowed_roles)
  );
$$;

-- 3. Table privileges.
--    Supabase normally creates these automatically; this project was built
--    without them, so staff were locked out of every table except the
--    catalogue. Grant staff DML explicitly and keep anon read-only on the
--    public catalogue.
grant usage on schema public to anon, authenticated;

revoke insert, update, delete on all tables in schema public from anon;
grant select on public.categories, public.products to anon;

grant select, insert, update, delete on
  public.profiles,
  public.categories,
  public.products,
  public.suppliers,
  public.inventory,
  public.stock_movements,
  public.customers,
  public.customer_communications,
  public.sales_deals,
  public.enquiries,
  public.enquiry_items,
  public.quotations,
  public.quotation_items,
  public.orders,
  public.order_items,
  public.payments,
  public.activity_logs
to authenticated;

-- 4. Replace the all-staff policies with role-scoped ones.

-- Operations roles manage the catalogue, stock and suppliers.
drop policy if exists "Staff can manage products" on public.products;
drop policy if exists "Staff can read products" on public.products;
create policy "Staff can read products" on public.products
  for select using (public.is_hycotex_staff());
drop policy if exists "Operations can manage products" on public.products;
create policy "Operations can manage products" on public.products
  for all using (public.has_hycotex_role(array['owner', 'admin', 'inventory']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'inventory']));

drop policy if exists "Staff can manage categories" on public.categories;
drop policy if exists "Operations can manage categories" on public.categories;
create policy "Operations can manage categories" on public.categories
  for all using (public.has_hycotex_role(array['owner', 'admin', 'inventory']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'inventory']));

drop policy if exists "Staff can manage inventory" on public.inventory;
drop policy if exists "Operations can manage inventory" on public.inventory;
create policy "Operations can manage inventory" on public.inventory
  for all using (public.has_hycotex_role(array['owner', 'admin', 'inventory']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'inventory']));

drop policy if exists "Staff can manage stock movements" on public.stock_movements;
drop policy if exists "Operations can manage stock movements" on public.stock_movements;
create policy "Operations can manage stock movements" on public.stock_movements
  for all using (public.has_hycotex_role(array['owner', 'admin', 'inventory']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'inventory']));

drop policy if exists "Staff can manage suppliers" on public.suppliers;
drop policy if exists "Operations can manage suppliers" on public.suppliers;
create policy "Operations can manage suppliers" on public.suppliers
  for all using (public.has_hycotex_role(array['owner', 'admin', 'inventory']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'inventory']));

-- Commercial roles manage customers, enquiries, quotes, orders and payments.
drop policy if exists "Staff can manage customers" on public.customers;
drop policy if exists "Commercial can manage customers" on public.customers;
create policy "Commercial can manage customers" on public.customers
  for all using (public.has_hycotex_role(array['owner', 'admin', 'sales']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'sales']));

drop policy if exists "Staff can manage customer communications" on public.customer_communications;
drop policy if exists "Commercial can manage customer communications" on public.customer_communications;
create policy "Commercial can manage customer communications" on public.customer_communications
  for all using (public.has_hycotex_role(array['owner', 'admin', 'sales']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'sales']));

drop policy if exists "Staff can manage sales deals" on public.sales_deals;
drop policy if exists "Commercial can manage sales deals" on public.sales_deals;
create policy "Commercial can manage sales deals" on public.sales_deals
  for all using (public.has_hycotex_role(array['owner', 'admin', 'sales']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'sales']));

drop policy if exists "Staff can manage business tables" on public.enquiries;
drop policy if exists "Commercial can manage enquiries" on public.enquiries;
create policy "Commercial can manage enquiries" on public.enquiries
  for all using (public.has_hycotex_role(array['owner', 'admin', 'sales']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'sales']));

drop policy if exists "Staff can manage enquiry items" on public.enquiry_items;
drop policy if exists "Commercial can manage enquiry items" on public.enquiry_items;
create policy "Commercial can manage enquiry items" on public.enquiry_items
  for all using (public.has_hycotex_role(array['owner', 'admin', 'sales']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'sales']));

drop policy if exists "Staff can manage quotations" on public.quotations;
drop policy if exists "Commercial can manage quotations" on public.quotations;
create policy "Commercial can manage quotations" on public.quotations
  for all using (public.has_hycotex_role(array['owner', 'admin', 'sales']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'sales']));

drop policy if exists "Staff can manage quotation items" on public.quotation_items;
drop policy if exists "Commercial can manage quotation items" on public.quotation_items;
create policy "Commercial can manage quotation items" on public.quotation_items
  for all using (public.has_hycotex_role(array['owner', 'admin', 'sales']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'sales']));

drop policy if exists "Staff can manage orders" on public.orders;
drop policy if exists "Commercial can manage orders" on public.orders;
create policy "Commercial can manage orders" on public.orders
  for all using (public.has_hycotex_role(array['owner', 'admin', 'sales']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'sales']));

drop policy if exists "Staff can manage order items" on public.order_items;
drop policy if exists "Commercial can manage order items" on public.order_items;
create policy "Commercial can manage order items" on public.order_items
  for all using (public.has_hycotex_role(array['owner', 'admin', 'sales']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'sales']));

drop policy if exists "Staff can manage payments" on public.payments;
drop policy if exists "Commercial can manage payments" on public.payments;
create policy "Commercial can manage payments" on public.payments
  for all using (public.has_hycotex_role(array['owner', 'admin', 'sales']))
  with check (public.has_hycotex_role(array['owner', 'admin', 'sales']));

-- 5. Read-only visibility across the business for all active staff.
--    (Kept separate from write policies so an inventory user can still look
--    at a customer record that a sales colleague created.)
drop policy if exists "Staff can read customers" on public.customers;
create policy "Staff can read customers" on public.customers
  for select using (public.is_hycotex_staff());

drop policy if exists "Staff can read enquiries" on public.enquiries;
create policy "Staff can read enquiries" on public.enquiries
  for select using (public.is_hycotex_staff());

drop policy if exists "Staff can read quotations" on public.quotations;
create policy "Staff can read quotations" on public.quotations
  for select using (public.is_hycotex_staff());

drop policy if exists "Staff can read orders" on public.orders;
create policy "Staff can read orders" on public.orders
  for select using (public.is_hycotex_staff());
