-- Read-only impact check for deleting the labelled test enquiries.
select json_build_object(
  'fk_referencing_enquiries',
  (
    select coalesce(json_agg(json_build_object(
      'table', conrelid::regclass::text,
      'name', conname,
      'definition', pg_get_constraintdef(oid)
    ) order by conrelid::regclass::text, conname), '[]'::json)
    from pg_constraint
    where confrelid = 'public.enquiries'::regclass
  ),
  'enquiry_id_columns',
  (
    select coalesce(json_agg(json_build_object(
      'table', table_name,
      'column', column_name
    ) order by table_name), '[]'::json)
    from information_schema.columns
    where table_schema = 'public' and column_name = 'enquiry_id'
  )
) as impact;
