-- Fix RLS infinite recursion on users table
-- This fixes the "42P17" infinite recursion error

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Allow authenticated users to manage users" ON users;

-- Create simple, non-recursive policies
CREATE POLICY "Users can view all users" ON users
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can insert users" ON users
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update users" ON users
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Users can delete users" ON users
  FOR DELETE USING (auth.role() = 'authenticated');

-- Enable RLS if not already enabled
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
