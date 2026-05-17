-- ============================================================
-- Phone + password auth & new-user profile setup
-- Run in Supabase Dashboard → SQL Editor (entire file)
-- ============================================================

-- 1) Profile fields for onboarding after first login
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS profile_completed BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS designation VARCHAR(100);
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS location VARCHAR(255);
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS auth_user_id UUID;

-- 2) Allow incomplete rows until the user finishes setup
ALTER TABLE public.users ALTER COLUMN name DROP NOT NULL;
ALTER TABLE public.users ALTER COLUMN email DROP NOT NULL;

-- 3) Mark existing users with real profiles as complete
UPDATE public.users
SET profile_completed = true
WHERE profile_completed = false
  AND COALESCE(NULLIF(TRIM(name), ''), '') NOT IN ('', 'New User')
  AND COALESCE(email, '') NOT LIKE '%@temp.com'
  AND email IS NOT NULL;

-- 4) Admin helper (fixes RLS recursion — safe to re-run)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE phone = (auth.jwt() ->> 'phone')
      AND role = 'admin'
  );
$$;

-- 5) Own-profile policies (phone from JWT must match users.phone)
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;

CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING ((auth.jwt() ->> 'phone') = phone);

CREATE POLICY "Users can insert own profile" ON public.users
  FOR INSERT WITH CHECK ((auth.jwt() ->> 'phone') = phone);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING ((auth.jwt() ->> 'phone') = phone);

-- 6) Admin policies (use is_admin(), not subquery on users)
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Admins can insert users" ON public.users;
DROP POLICY IF EXISTS "Admins can update users" ON public.users;
DROP POLICY IF EXISTS "Admins can delete users" ON public.users;

CREATE POLICY "Admins can view all users" ON public.users
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can insert users" ON public.users
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update users" ON public.users
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete users" ON public.users
  FOR DELETE USING (public.is_admin());

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Done. In Dashboard → Authentication → Providers → Phone:
--   • Enable Phone provider
--   • Enable phone sign-ups
--   • For testing: disable "Confirm phone" or users must verify OTP on signup
