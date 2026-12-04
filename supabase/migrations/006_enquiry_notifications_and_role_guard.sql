-- HYCOTEX NIGERIA LIMITED — Migration 006: Enquiry Email Notifications & Role-Change Guard
-- Safe to re-run (idempotent). Does not modify 001–005.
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
