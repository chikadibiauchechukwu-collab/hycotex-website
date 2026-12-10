-- Read-only check that the dry run left no changes behind.
select json_build_object(
  'new_columns_present',
  (
    select count(*)
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'enquiries'
      and (
        column_name like 'notification%'
        or column_name in ('reference', 'whatsapp_follow_up')
      )
  ),
  'enquiries',
  (select count(*) from public.enquiries),
  'enquiry_items',
  (select count(*) from public.enquiry_items),
  'guard_trigger_present',
  (
    select count(*)
    from pg_trigger
    where tgrelid = 'public.profiles'::regclass
      and tgname = 'guard_profile_role_changes'
  ),
  'reference_index',
  to_regclass('public.idx_enquiries_reference')::text
) as state_after_dry_run;
