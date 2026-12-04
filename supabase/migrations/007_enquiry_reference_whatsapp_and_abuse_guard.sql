-- HYCOTEX NIGERIA LIMITED — Migration 007
-- Enquiry reference, WhatsApp follow-up tracking and public-submission abuse guard.
--
-- Safe to re-run (idempotent). Does not modify 001–006.
--
-- This migration is optional for the zero-budget save path: enquiries are still
-- stored by the existing submit_public_enquiry RPC. It adds the human reference,
-- staff WhatsApp follow-up state, and database-level rate limiting.

-- 1. Stable human-readable reference for every enquiry
--
-- Generated from the row UUID so the reference can never be edited or guessed
-- inconsistently. Matches src/lib/enquiryMessage.ts and api/enquiry.ts.
alter table public.enquiries
  add column if not exists reference text
  generated always as ('HYC-ENQ-' || upper(substr(replace(id::text, '-', ''), 1, 8))) stored;

create unique index if not exists idx_enquiries_reference on public.enquiries(reference);
create index if not exists idx_enquiries_created_at on public.enquiries(created_at desc);
create index if not exists idx_enquiries_email_created on public.enquiries(lower(email), created_at desc);

-- 2. Staff-managed WhatsApp follow-up state
alter table public.enquiries
  add column if not exists whatsapp_follow_up text not null default 'Not contacted'
    check (whatsapp_follow_up in ('Not contacted', 'Contacted', 'Customer replied', 'Closed'));

-- 3. Harden the public submission RPC
--
-- Changes versus 003:
--   * validates name, email, phone, location and payload sizes server-side;
--   * returns the existing enquiry when an identical submission is retried
--     within two minutes (double-click / network retry protection);
--   * caps submissions per email (8/hour) and per phone (20/hour);
--   * trims values and clamps item names / quantities.
-- The signature and SECURITY DEFINER behaviour are unchanged, so existing
-- grants and client calls keep working.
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
  v_email text;
  v_phone text;
  v_requirements text;
  v_duplicate_id uuid;
  v_recent integer;
begin
  v_email := lower(trim(coalesce(p_email, '')));
  v_phone := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  v_requirements := coalesce(nullif(trim(coalesce(p_additional_requirements, '')), ''), '');

  -- Required values
  if char_length(trim(coalesce(p_full_name, ''))) < 2 then
    raise exception 'A valid name is required.';
  end if;
  if char_length(v_email) < 5
     or v_email !~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' then
    raise exception 'A valid email is required.';
  end if;
  if char_length(v_phone) < 7 or char_length(v_phone) > 15 then
    raise exception 'A valid phone number is required.';
  end if;
  if char_length(trim(coalesce(p_delivery_location, ''))) < 3 then
    raise exception 'A delivery location is required.';
  end if;

  -- Size limits (the client caps these too; this protects direct RPC calls)
  if char_length(coalesce(p_full_name, '')) > 200
     or char_length(coalesce(p_email, '')) > 320
     or char_length(coalesce(p_phone, '')) > 40
     or char_length(coalesce(p_delivery_location, '')) > 300
     or char_length(coalesce(p_company_name, '')) > 200
     or char_length(coalesce(p_additional_requirements, '')) > 8000 then
    raise exception 'Submission exceeds the allowed length.';
  end if;

  if jsonb_typeof(coalesce(p_items, '[]'::jsonb)) <> 'array' then
    raise exception 'Items must be a JSON array.';
  end if;
  if jsonb_array_length(coalesce(p_items, '[]'::jsonb)) > 50 then
    raise exception 'Too many items in one enquiry.';
  end if;

  -- Duplicate retry: return the row created by the same submission.
  select id
    into v_duplicate_id
    from public.enquiries
   where lower(email) = v_email
     and regexp_replace(phone, '[^0-9]', '', 'g') = v_phone
     and coalesce(additional_requirements, '') = v_requirements
     and created_at >= now() - interval '2 minutes'
   order by created_at desc
   limit 1;

  if v_duplicate_id is not null then
    return v_duplicate_id;
  end if;

  -- Abuse guard: cap repeated submissions from one email / phone.
  select count(*)
    into v_recent
    from public.enquiries
   where lower(email) = v_email
     and created_at >= now() - interval '1 hour';

  if v_recent >= 8 then
    raise exception 'Too many enquiries from this email address. Please wait an hour and try again.';
  end if;

  select count(*)
    into v_recent
    from public.enquiries
   where regexp_replace(phone, '[^0-9]', '', 'g') = v_phone
     and created_at >= now() - interval '1 hour';

  if v_recent >= 20 then
    raise exception 'Too many enquiries from this phone number. Please wait an hour and try again.';
  end if;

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
    trim(p_full_name),
    nullif(trim(coalesce(p_company_name, '')), ''),
    v_email,
    trim(p_phone),
    trim(p_delivery_location),
    case when p_preferred_contact in ('WhatsApp', 'Email', 'Phone call') then p_preferred_contact else 'WhatsApp' end,
    nullif(v_requirements, ''),
    'website',
    'New'
  )
  returning id into v_enquiry_id;

  for v_item in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb))
  loop
    insert into public.enquiry_items (enquiry_id, product_name, category_name, quantity)
    values (
      v_enquiry_id,
      left(coalesce(nullif(trim(v_item ->> 'product_name'), ''), 'Equipment'), 200),
      left(nullif(trim(coalesce(v_item ->> 'category_name', '')), ''), 120),
      case
        when (v_item ->> 'quantity') ~ '^[0-9]+$'
          then greatest(1, least(100000, (v_item ->> 'quantity')::numeric))::integer
        else 1
      end
    );
  end loop;

  return v_enquiry_id;
end;
$$;

grant execute on function public.submit_public_enquiry(text, text, text, text, text, text, text, jsonb)
  to anon, authenticated;
