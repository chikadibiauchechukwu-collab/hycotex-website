-- HYCOTEX — read-only pre-migration preview, single JSON result. Changes nothing.
select json_build_object(
  'expected_columns_present',
  (
    select coalesce(json_agg(json_build_object(
      'column', column_name,
      'type', data_type,
      'generated', is_generated
    ) order by column_name), '[]'::json)
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'enquiries'
      and (
        column_name like 'notification%'
        or column_name in ('reference', 'whatsapp_follow_up')
      )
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
  'sizes',
  json_build_object(
    'enquiries', (select count(*) from public.enquiries),
    'enquiry_items', (select count(*) from public.enquiry_items)
  ),
  'cleanup_rows',
  (
    select coalesce(json_agg(json_build_object(
      'id', e.id,
      'name', e.full_name,
      'email', e.email,
      'phone', e.phone,
      'status', e.status,
      'source', e.source,
      'created_at', e.created_at,
      'item_rows', (select count(*) from public.enquiry_items i where i.enquiry_id = e.id)
    ) order by e.created_at), '[]'::json)
    from public.enquiries e
    where e.email in ('bad', 'system-test@example.com')
       or e.email like 'system-test-%@example.com'
       or e.full_name like 'HYCOTEX Automated%'
       or e.full_name = 'HYCOTEX System Test (safe to delete)'
  ),
  'rows_remaining_after_cleanup',
  (
    select count(*)
    from public.enquiries e
    where not (
      e.email in ('bad', 'system-test@example.com')
      or e.email like 'system-test-%@example.com'
      or e.full_name like 'HYCOTEX Automated%'
      or e.full_name = 'HYCOTEX System Test (safe to delete)'
    )
  ),
  'profile_roles',
  (
    select coalesce(json_agg(json_build_object(
      'role', role,
      'active', is_active,
      'count', n
    ) order by role, is_active), '[]'::json)
    from (
      select role, is_active, count(*) as n
      from public.profiles
      group by role, is_active
    ) p
  ),
  'triggers',
  (
    select coalesce(json_agg(json_build_object(
      'table', event_object_table,
      'trigger', trigger_name,
      'timing', action_timing,
      'event', event_manipulation
    ) order by event_object_table, trigger_name), '[]'::json)
    from information_schema.triggers
    where trigger_schema = 'public'
      and event_object_table in ('profiles', 'enquiries')
  ),
  'object_collisions',
  json_build_object(
    'reference_index', to_regclass('public.idx_enquiries_reference')::text,
    'created_at_index', to_regclass('public.idx_enquiries_created_at')::text,
    'email_created_index', to_regclass('public.idx_enquiries_email_created')::text
  )
) as preview;
