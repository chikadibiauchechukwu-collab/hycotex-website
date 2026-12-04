-- HYCOTEX NIGERIA LIMITED — MANUAL Owner transfer
--
-- This file is intentionally NOT in supabase/migrations/. It must not run
-- automatically on deploy, because the father's login account has to be
-- confirmed by a human before roles change.
--
-- BEFORE RUNNING:
--   1. Run the PRE-FLIGHT query at the bottom of this file in the Supabase
--      SQL Editor.
--   2. Confirm that hycotexnigerialimited2017@gmail.com is genuinely your
--      father's own login (not merely the shared business inbox), and that
--      he can authenticate with it.
--   3. Only then run the DO block. It is atomic: if anything is missing or
--      the system would be left without exactly one active owner, it aborts
--      and no role is changed.
--
-- It never deletes an auth user, never changes a password, and never touches
-- the anon/client keys. RLS and the migration-006 role guard stay in force.

begin;

do $$
declare
  v_current_email text := 'chikadibiauchechukwu@gmail.com';
  v_new_email text := 'hycotexnigerialimited2017@gmail.com';

  v_current_auth_id uuid;
  v_new_auth_id uuid;
  v_current_confirmed timestamptz;
  v_new_confirmed timestamptz;

  v_current_profile public.profiles%rowtype;
  v_new_profile public.profiles%rowtype;

  v_owner_count integer;
begin
  -- 1. Both auth users must already exist.
  select id, email_confirmed_at
    into v_current_auth_id, v_current_confirmed
    from auth.users
   where lower(email) = lower(v_current_email);

  if v_current_auth_id is null then
    raise exception 'ABORT: % was not found in auth.users. No roles were changed.', v_current_email;
  end if;

  if v_current_confirmed is null then
    raise exception 'ABORT: % exists but its email is not confirmed. No roles were changed.', v_current_email;
  end if;

  select id, email_confirmed_at
    into v_new_auth_id, v_new_confirmed
    from auth.users
   where lower(email) = lower(v_new_email);

  if v_new_auth_id is null then
    raise exception 'ABORT: % was not found in auth.users. No roles were changed.', v_new_email;
  end if;

  if v_new_confirmed is null then
    raise exception 'ABORT: % exists but its email is not confirmed. No roles were changed.', v_new_email;
  end if;

  if v_current_auth_id = v_new_auth_id then
    raise exception 'ABORT: The two email addresses resolve to the same auth user. No roles were changed.';
  end if;

  -- 2. Both profiles must exist and match their Auth user IDs.
  select * into v_current_profile
    from public.profiles
   where id = v_current_auth_id;

  if not found then
    raise exception 'ABORT: No public.profiles row exists for % (%). No roles were changed.', v_current_email, v_current_auth_id;
  end if;

  if lower(v_current_profile.email) <> lower(v_current_email) then
    raise exception 'ABORT: Profile email % does not match auth email %. No roles were changed.', v_current_profile.email, v_current_email;
  end if;

  select * into v_new_profile
    from public.profiles
   where id = v_new_auth_id;

  if not found then
    raise exception 'ABORT: No public.profiles row exists for % (%). No roles were changed.', v_new_email, v_new_auth_id;
  end if;

  if lower(v_new_profile.email) <> lower(v_new_email) then
    raise exception 'ABORT: Profile email % does not match auth email %. No roles were changed.', v_new_profile.email, v_new_email;
  end if;

  -- 3. Promote the father FIRST, then demote the current owner. This ordering
  --    matters: the migration-006 guard refuses to remove the last active
  --    owner, so the system always has an owner during the change.
  update public.profiles
     set role = 'owner',
         is_active = true,
         updated_at = now()
   where id = v_new_auth_id;

  update public.profiles
     set role = 'admin',
         is_active = true,
         updated_at = now()
   where id = v_current_auth_id;

  -- 4. Final safety assertion: exactly one owner, and it is the father.
  select count(*) into v_owner_count
    from public.profiles
   where role = 'owner';

  if v_owner_count <> 1 then
    raise exception 'ABORT: Expected exactly one owner after the transfer, found %. Rolling back.', v_owner_count;
  end if;

  if not exists (
    select 1 from public.profiles
     where id = v_new_auth_id and role = 'owner' and is_active = true
  ) then
    raise exception 'ABORT: The father account is not the active owner after the transfer. Rolling back.';
  end if;

  if not exists (
    select 1 from public.profiles
     where id = v_current_auth_id and role = 'admin'
  ) then
    raise exception 'ABORT: The administrator account is not admin after the transfer. Rolling back.';
  end if;

  raise notice 'SUCCESS: owner = %, admin = %.', v_new_email, v_current_email;
end $$;

commit;

-- POST-CHECK — expected exactly two rows:
--   hycotexnigerialimited2017@gmail.com | owner | true
--   chikadibiauchechukwu@gmail.com      | admin | true
select id, email, full_name, role, is_active, updated_at
  from public.profiles
 where lower(email) in (
   lower('chikadibiauchechukwu@gmail.com'),
   lower('hycotexnigerialimited2017@gmail.com')
 )
 order by role desc, email;

-- Ownership uniqueness check — expected 1 (the father).
select count(*) as active_owner_count
  from public.profiles
 where role = 'owner' and is_active = true;

-- Auth account preservation check — both rows must still exist, neither
-- deleted, neither password changed by this script. `last_sign_in_at` is
-- evidence that sign-in has succeeded at least once; it will be null until
-- each person has actually logged in.
select u.id, u.email, u.email_confirmed_at, u.last_sign_in_at, u.banned_until,
       u.created_at, u.updated_at
  from auth.users u
 where lower(u.email) in (
   lower('chikadibiauchechukwu@gmail.com'),
   lower('hycotexnigerialimited2017@gmail.com')
 )
 order by u.email;

-- ---------------------------------------------------------------------------
-- PRE-FLIGHT (run this first, separately)
-- ---------------------------------------------------------------------------
-- select u.id, u.email, u.email_confirmed_at, u.created_at,
--        p.full_name, p.role, p.is_active
--   from auth.users u
--   left join public.profiles p on p.id = u.id
--  where lower(u.email) in (
--    lower('chikadibiauchechukwu@gmail.com'),
--    lower('hycotexnigerialimited2017@gmail.com')
--  );
