-- ============================================================
-- FIX: Infinite recursion in RLS policies on "users" table
-- Run this in Supabase Dashboard → SQL Editor
-- ============================================================
-- Problem: Policies like "Admins can view all users" use
--   EXISTS (SELECT 1 FROM users WHERE ...), which triggers
--   RLS on users again → infinite recursion (42P17).
-- Solution: Use a SECURITY DEFINER function so the admin check
--   runs without re-entering RLS on users.
-- ============================================================

-- 1) Helper: returns true if current JWT phone belongs to an admin
--    SECURITY DEFINER = runs with definer's rights, so the SELECT
--    inside does not trigger RLS recursion.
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

-- 2) Drop the policies that cause recursion (on users only)
DROP POLICY IF EXISTS "Admins can view all users" ON users;
DROP POLICY IF EXISTS "Admins can insert users" ON users;
DROP POLICY IF EXISTS "Admins can update users" ON users;
DROP POLICY IF EXISTS "Admins can delete users" ON users;

-- 3) Recreate admin policies using the function (no SELECT from users in policy)
CREATE POLICY "Admins can view all users" ON users
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can insert users" ON users
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update users" ON users
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete users" ON users
  FOR DELETE USING (public.is_admin());

-- Done. Keep existing policies:
--   "Users can view own profile"  -> (auth.jwt() ->> 'phone') = phone
--   "Users can insert own profile" -> same
--   "Users can update own profile" -> same
-- These do not query users, so no recursion.
