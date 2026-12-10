begin;
-- HYCOTEX NIGERIA LIMITED — generated bundle
-- Contains, in order:
--   1. migration 006 (notification columns + role-change guard)
--   2. migration 007 (reference, WhatsApp follow-up, RPC hardening)
--   3. cleanup of the labelled verification test rows
--
-- Generated from the migration files; re-run those files directly if they change.
-- Safe to re-run. Run only against the HYCOTEX Supabase project.
-- ============================================================================
-- HYCOTEX NIGERIA LIMITED â€” Migration 006: Enquiry Email Notifications & Role-Change Guard
-- Safe to re-run (idempotent). Does not modify 001â€“005.
--
-- This migration only prepares the database. It does not send email and does
-- not change any existing profile role.

-- 1. Notification tracking on public.enquiries
--
-- Every enquiry is stored first. The server-side notification endpoint then
-- records whether the provider accepted the email, so the Admin Dashboard can
-- distinguish "saved but not emailed" from "saved and emailed" and show the
-- provider error when delivery fails.
alter table public.enquiries
  add column if not exists notification_status text not null default 'pending'
    check (notification_status in ('pending', 'sent', 'failed', 'not_configured')),
  add column if not exists notification_error text,
  add column if not exists notification_attempted_at timestamptz,
  add column if not exists notification_sent_at timestamptz;

create index if not exists idx_enquiries_notification_status
  on public.enquiries(notification_status, created_at desc);

-- 2. Row-level guard for staff role / activation changes
--
-- RLS already restricts profile updates to an active owner ("Owner can update
-- profiles" in 003). This trigger adds defence in depth:
--   * a non-owner can never change a role or activation flag, even if a future
--     policy is accidentally widened;
--   * nobody can promote themselves to owner;
--   * the last active owner cannot be demoted or deactivated, so the system
--     can never be left without an active owner.
--
-- Trusted server-side contexts (SQL editor / service_role) have no auth.uid();
-- they are still prevented from removing the last active owner.
create or replace function private.guard_profile_role_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_is_owner boolean;
  v_other_active_owners integer;
begin
  -- Nothing relevant changed.
  if new.role is not distinct from old.role
     and new.is_active is not distinct from old.is_active then
    return new;
  end if;

  -- Protect the last active owner in every context.
  if old.role = 'owner' and old.is_active = true
     and (new.role is distinct from 'owner' or new.is_active is distinct from true) then
    select count(*)
      into v_other_active_owners
      from public.profiles
     where role = 'owner'
       and is_active = true
       and id <> old.id;

    if v_other_active_owners = 0 then
      raise exception 'Cannot remove the last active owner. Promote another owner first.';
    end if;
  end if;

  -- Trusted server-side contexts (SQL editor / service_role): no end-user uid.
  if auth.uid() is null then
    return new;
  end if;

  select exists (
    select 1
      from public.profiles
     where id = auth.uid()
       and role = 'owner'
       and is_active = true
  ) into v_is_owner;

  if not v_is_owner then
    raise exception 'Only an active owner can change staff roles or activation status.';
  end if;

  return new;
end;
$$;

revoke all on function private.guard_profile_role_changes() from public, anon, authenticated;

drop trigger if exists guard_profile_role_changes on public.profiles;
create trigger guard_profile_role_changes
  before update of role, is_active on public.profiles
  for each row execute function private.guard_profile_role_changes();


-- HYCOTEX NIGERIA LIMITED â€” Migration 007
-- Enquiry reference, WhatsApp follow-up tracking and public-submission abuse guard.
--
-- Safe to re-run (idempotent). Does not modify 001â€“006.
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

-- ============================================================================
-- 3. Remove labelled verification test rows (items cascade)
-- ============================================================================
delete from public.enquiries
where email in ('bad', 'system-test@example.com')
   or email like 'system-test-%@example.com'
   or full_name like 'HYCOTEX Automated%'
   or full_name = 'HYCOTEX System Test (safe to delete)';

-- ============================================================================
-- Dry-run verification (inside the transaction, before rollback)
-- ============================================================================
select json_build_object(
  'columns',
  (
    select coalesce(json_agg(json_build_object(
      'column', column_name,
      'generated', is_generated,
      'nullable', is_nullable,
      'default', column_default
    ) order by column_name), '[]'::json)
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'enquiries'
      and (
        column_name like 'notification%'
        or column_name in ('reference', 'whatsapp_follow_up')
      )
  ),
  'indexes',
  (
    select coalesce(json_agg(indexname order by indexname), '[]'::json)
    from pg_indexes
    where schemaname = 'public' and tablename = 'enquiries'
  ),
  'rpc',
  (
    select coalesce(json_agg(json_build_object(
      'name', proname,
      'arguments', pg_get_function_identity_arguments(oid)
    )), '[]'::json)
    from pg_proc
    where pronamespace = 'public'::regnamespace
      and proname = 'submit_public_enquiry'
  ),
  'profiles_trigger',
  (
    select coalesce(json_agg(tgname order by tgname), '[]'::json)
    from pg_trigger
    where tgrelid = 'public.profiles'::regclass and not tgisinternal
  ),
  'enquiries_after_cleanup', (select count(*) from public.enquiries),
  'enquiry_items_after_cleanup', (select count(*) from public.enquiry_items),
  'profiles',
  (
    select coalesce(json_agg(json_build_object(
      'role', role, 'active', is_active, 'count', n
    ) order by role, is_active), '[]'::json)
    from (
      select role, is_active, count(*) as n
      from public.profiles
      group by role, is_active
    ) p
  )
) as dry_run;
rollback;
