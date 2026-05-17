-- ===================================
-- FIX RLS POLICIES FOR ANON/PUBLIC ACCESS
-- ===================================

-- Drop existing policies that require authentication
DROP POLICY IF EXISTS "Authenticated users can view clients" ON clients;
DROP POLICY IF EXISTS "Authenticated users can view leads" ON leads;
DROP POLICY IF EXISTS "Authenticated users can view job requirements" ON job_requirements;
DROP POLICY IF EXISTS "Authenticated users can view follow-ups" ON follow_ups;
DROP POLICY IF EXISTS "Authenticated users can view invoices" ON invoices;
DROP POLICY IF EXISTS "Authenticated users can view alerts" ON alerts;

-- Create public read policies for all tables (for development)
-- In production, you should configure proper authentication

-- Clients: Allow public read
CREATE POLICY "Public can view clients" ON clients FOR SELECT USING (true);

-- Leads: Allow public read
CREATE POLICY "Public can view leads" ON leads FOR SELECT USING (true);

-- Job Requirements: Allow public read
CREATE POLICY "Public can view job requirements" ON job_requirements FOR SELECT USING (true);

-- Recruiters: Allow public read
CREATE POLICY "Public can view recruiters" ON recruiters FOR SELECT USING (true);

-- Follow-ups: Allow public read
CREATE POLICY "Public can view follow-ups" ON follow_ups FOR SELECT USING (true);

-- Invoices: Allow public read
CREATE POLICY "Public can view invoices" ON invoices FOR SELECT USING (true);

-- Alerts: Allow public read
CREATE POLICY "Public can view alerts" ON alerts FOR SELECT USING (true);

-- Commission Rules: Allow public read
CREATE POLICY "Public can view commission_rules" ON commission_rules FOR SELECT USING (true);

-- System Config: Allow public read
CREATE POLICY "Public can view system_config" ON system_config FOR SELECT USING (true);

-- Audit Logs: Allow public read
CREATE POLICY "Public can view audit_logs" ON audit_logs FOR SELECT USING (true);

-- Users: Allow public read (for viewing team members)
CREATE POLICY "Public can view users" ON users FOR SELECT USING (true);

-- Verify policies
SELECT tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename;
