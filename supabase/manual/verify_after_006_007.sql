-- HYCOTEX — read-only verification after applying migrations 006 and 007.
select json_build_object(
  'columns',
  (
    select coalesce(json_agg(json_build_object(
      'column', column_name,
      'type', data_type,
      'generated', is_generated,
      'generation_expression', generation_expression,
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
  'guard_trigger',
  (
    select coalesce(json_agg(json_build_object(
      'name', tgname,
      'definition', pg_get_triggerdef(oid)
    ) order by tgname), '[]'::json)
    from pg_trigger
    where tgrelid = 'public.profiles'::regclass and not tgisinternal
  ),
  'test_rows_remaining',
  (
    select count(*)
    from public.enquiries e
    where e.email in ('bad', 'system-test@example.com')
       or e.email like 'system-test-%@example.com'
       or e.full_name like 'HYCOTEX Automated%'
       or e.full_name = 'HYCOTEX System Test (safe to delete)'
  ),
  'enquiries_total', (select count(*) from public.enquiries),
  'enquiry_items_total', (select count(*) from public.enquiry_items),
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
  ),
  'enquiry_rls',
  (
    select json_build_object(
      'enquiries_rls', (select relrowsecurity from pg_class where oid = 'public.enquiries'::regclass),
      'items_rls', (select relrowsecurity from pg_class where oid = 'public.enquiry_items'::regclass),
      'policies', (select count(*) from pg_policies where schemaname = 'public' and tablename in ('enquiries', 'enquiry_items'))
    )
  )
) as verification;
