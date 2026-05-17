-- Optional: normalize existing phone numbers in users table to E.164 (+91…)
-- Run once in Supabase SQL Editor if you have 409 duplicate / login mismatches

-- 10-digit Indian numbers → +91XXXXXXXXXX
UPDATE public.users
SET phone = '+91' || phone
WHERE phone ~ '^[0-9]{10}$';

-- 12-digit starting with 91 → +919876543210
UPDATE public.users
SET phone = '+' || phone
WHERE phone ~ '^91[0-9]{10}$';

-- Remove duplicate rows after normalize (keep oldest) — review results before running DELETE
-- SELECT phone, COUNT(*) FROM public.users GROUP BY phone HAVING COUNT(*) > 1;
