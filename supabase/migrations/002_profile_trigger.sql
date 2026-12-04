-- HYCOTEX NIGERIA LIMITED — Migration 002: Hardened Auth User Profile Trigger & Safe Backfill
-- Safe to re-run (idempotent). Does not grant admin/owner privileges automatically.

-- 1. Non-exposed private schema for internal security-definer functions
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- 2. Trigger function in private schema with empty search_path and fully qualified objects
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email, role, is_active)
  values (
    new.id,
    COALESCE(
      new.raw_user_meta_data ->> 'full_name',
      pg_catalog.split_part(new.email, '@', 1)
    ),
    new.email,
    'sales',
    false
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Restrict direct execution; only the auth.users trigger needs to invoke it
revoke all on function private.handle_new_auth_user() from public, anon, authenticated;

-- 3. Attach trigger to auth.users
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_auth_user();

-- 4. Backfill profiles for existing auth.users (inactive by default, no duplicate inserts)
insert into public.profiles (id, full_name, email, role, is_active)
select
  u.id,
  COALESCE(
    u.raw_user_meta_data ->> 'full_name',
    pg_catalog.split_part(u.email, '@', 1)
  ),
  u.email,
  'sales',
  false
from auth.users as u
on conflict (id) do nothing;

-- 5. Explicit manual activation (run separately for authorised HYCOTEX staff only):
-- update public.profiles
-- set role = 'owner', is_active = true
-- where email = 'your-owner-email@hycotex.com';
