-- HYCOTEX NIGERIA LIMITED — Migration 004: Customer Commerce, Server-Side Order Creation & Tracking
-- Safe to re-run (idempotent). Does not modify 001, 002, or 003.

-- 1. Extend public.orders with customer snapshot, delivery, payment, and internal notes
alter table public.orders
  add column if not exists customer_name text,
  add column if not exists customer_email text,
  add column if not exists customer_phone text,
  add column if not exists company_name text,
  add column if not exists delivery_address text,
  add column if not exists delivery_city text,
  add column if not exists delivery_state text,
  add column if not exists order_notes text,
  add column if not exists payment_status text not null default 'Pending' check (payment_status in ('Pending', 'Awaiting Verification', 'Confirmed', 'Refunded')),
  add column if not exists payment_method text not null default 'Quotation / Bank Transfer',
  add column if not exists payment_reference text,
  add column if not exists internal_notes text;

-- 2. Server-side public order creation RPC (never trusts client-supplied prices)
create or replace function public.create_public_order(
  p_full_name text,
  p_email text,
  p_phone text,
  p_delivery_address text,
  p_delivery_city text,
  p_delivery_state text,
  p_company_name text default null,
  p_order_notes text default null,
  p_items jsonb default '[]'::jsonb
)
returns table (order_id uuid, order_number text, total_amount_ngn numeric)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_customer_id uuid;
  v_total numeric(14, 2) := 0;
  v_item jsonb;
  v_prod record;
  v_qty integer;
  v_unit_price numeric(14, 2);
begin
  if coalesce(trim(p_full_name), '') = '' or coalesce(trim(p_email), '') = '' or coalesce(trim(p_phone), '') = '' then
    raise exception 'Customer name, email, and phone are required.';
  end if;
  if coalesce(trim(p_delivery_address), '') = '' or coalesce(trim(p_delivery_city), '') = '' or coalesce(trim(p_delivery_state), '') = '' then
    raise exception 'Delivery address, city, and state are required.';
  end if;
  if jsonb_array_length(coalesce(p_items, '[]'::jsonb)) = 0 then
    raise exception 'At least one product is required to place an order.';
  end if;

  -- Create customer record
  insert into public.customers (full_name, company_name, email, phone, location)
  values (
    trim(p_full_name),
    nullif(trim(coalesce(p_company_name, '')), ''),
    lower(trim(p_email)),
    trim(p_phone),
    trim(p_delivery_city) || ', ' || trim(p_delivery_state)
  )
  returning id into v_customer_id;

  v_order_number := 'HYC-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 4));

  insert into public.orders (
    order_number,
    customer_id,
    customer_name,
    customer_email,
    customer_phone,
    company_name,
    delivery_address,
    delivery_city,
    delivery_state,
    order_notes,
    total_amount_ngn,
    status,
    payment_status
  ) values (
    v_order_number,
    v_customer_id,
    trim(p_full_name),
    lower(trim(p_email)),
    trim(p_phone),
    nullif(trim(coalesce(p_company_name, '')), ''),
    trim(p_delivery_address),
    trim(p_delivery_city),
    trim(p_delivery_state),
    nullif(trim(coalesce(p_order_notes, '')), ''),
    0,
    'Confirmed',
    'Pending'
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := greatest(1, coalesce((v_item ->> 'quantity')::integer, 1));
    v_unit_price := 0;

    -- Look up trusted server-side price if product_id is a valid UUID in public.products
    if (v_item ->> 'product_id') ~* '^[0-9a-f-]{36}$' then
      select id, name, selling_price_ngn into v_prod
      from public.products
      where id = (v_item ->> 'product_id')::uuid and is_active = true;

      if found then
        v_unit_price := coalesce(v_prod.selling_price_ngn, 0);
        insert into public.order_items (order_id, product_id, product_name, quantity, unit_price_ngn)
        values (v_order_id, v_prod.id, v_prod.name, v_qty, v_unit_price);
      else
        insert into public.order_items (order_id, product_id, product_name, quantity, unit_price_ngn)
        values (v_order_id, null, coalesce(v_item ->> 'product_name', 'Equipment'), v_qty, 0);
      end if;
    else
      insert into public.order_items (order_id, product_id, product_name, quantity, unit_price_ngn)
      values (v_order_id, null, coalesce(v_item ->> 'product_name', 'Equipment'), v_qty, 0);
    end if;

    v_total := v_total + (v_unit_price * v_qty);
  end loop;

  update public.orders set total_amount_ngn = v_total where id = v_order_id;

  return query select v_order_id, v_order_number, v_total;
end;
$$;

grant execute on function public.create_public_order(text, text, text, text, text, text, text, text, jsonb) to anon, authenticated;

-- 3. Secure public order tracking RPC (requires matching order_number AND email)
create or replace function public.track_public_order(
  p_order_number text,
  p_email text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order record;
  v_items jsonb;
begin
  select
    id,
    order_number,
    status,
    payment_status,
    total_amount_ngn,
    delivery_city,
    delivery_state,
    created_at
  into v_order
  from public.orders
  where upper(trim(order_number)) = upper(trim(p_order_number))
    and lower(trim(customer_email)) = lower(trim(p_email))
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'product_name', product_name,
    'quantity', quantity,
    'unit_price_ngn', unit_price_ngn
  )), '[]'::jsonb)
  into v_items
  from public.order_items
  where order_id = v_order.id;

  return jsonb_build_object(
    'order_number', v_order.order_number,
    'status', v_order.status,
    'payment_status', v_order.payment_status,
    'total_amount_ngn', v_order.total_amount_ngn,
    'delivery_city', v_order.delivery_city,
    'delivery_state', v_order.delivery_state,
    'created_at', v_order.created_at,
    'items', v_items
  );
end;
$$;

grant execute on function public.track_public_order(text, text) to anon, authenticated;
