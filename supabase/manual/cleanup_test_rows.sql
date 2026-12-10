-- Remove only the clearly-labelled verification enquiries.
-- Used on 2026-12-04 to remove the verification rows.
-- Do not re-run against a database containing real customer enquiries.
delete from public.enquiries
where email in ('bad', 'system-test@example.com')
   or email like 'system-test-%@example.com'
   or full_name like 'HYCOTEX Automated%'
   or full_name = 'HYCOTEX System Test (safe to delete)';
