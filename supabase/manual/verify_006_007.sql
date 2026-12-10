-- HYCOTEX — read-only verification after migrations 006 and 007.
-- Safe to run repeatedly; changes nothing.

-- 1. Expected columns: notification_* plus reference and whatsapp_follow_up.
select column_name, data_type, is_generated
from information_schema.columns
where table_schema = 'public'
  and table_name = 'enquiries'
  and (
    column_name like 'notification%'
    or column_name in ('reference', 'whatsapp_follow_up')
  )
order by column_name;

-- 2. Expected indexes.
select indexname
from pg_indexes
where schemaname = 'public'
  and tablename = 'enquiries'
order by indexname;

-- 3. Verification test rows that should have been removed.
select count(*) as test_rows_remaining
from public.enquiries
where email in ('bad', 'system-test@example.com')
   or email like 'system-test-%@example.com'
   or full_name like 'HYCOTEX Automated%'
   or full_name = 'HYCOTEX System Test (safe to delete)';

-- 4. The public RPC should still exist with its original signature.
select proname, pg_get_function_identity_arguments(oid) as arguments
from pg_proc
where pronamespace = 'public'::regnamespace
  and proname = 'submit_public_enquiry';
