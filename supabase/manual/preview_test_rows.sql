-- Read-only preview of the labelled verification rows before cleanup.
select json_build_object(
  'test_rows',
  (
    select coalesce(json_agg(json_build_object(
      'id', e.id,
      'reference', e.reference,
      'name', e.full_name,
      'email', e.email,
      'phone', e.phone,
      'created_at', e.created_at,
      'item_rows', (select count(*) from public.enquiry_items i where i.enquiry_id = e.id)
    ) order by e.created_at), '[]'::json)
    from public.enquiries e
    where e.email in ('bad', 'system-test@example.com')
       or e.email like 'system-test-%@example.com'
       or e.full_name like 'HYCOTEX Automated%'
       or e.full_name = 'HYCOTEX System Test (safe to delete)'
  ),
  'test_row_count',
  (
    select count(*)
    from public.enquiries e
    where e.email in ('bad', 'system-test@example.com')
       or e.email like 'system-test-%@example.com'
       or e.full_name like 'HYCOTEX Automated%'
       or e.full_name = 'HYCOTEX System Test (safe to delete)'
  ),
  'total_enquiries', (select count(*) from public.enquiries),
  'total_enquiry_items', (select count(*) from public.enquiry_items)
) as preview;
