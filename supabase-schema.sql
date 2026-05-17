-- ===================================
-- JOBSNEXGEN CRM DATABASE SCHEMA
-- ===================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ===================================
-- USERS TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'bdm', 'recruiter', 'hr')),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- CLIENTS TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name VARCHAR(255) NOT NULL,
  industry VARCHAR(100),
  location VARCHAR(255),
  hr_contact_person VARCHAR(255),
  phone VARCHAR(20),
  email VARCHAR(255),
  credit_period INTEGER DEFAULT 30,
  pricing_model VARCHAR(50) DEFAULT 'per_hire' CHECK (pricing_model IN ('per_hire', 'retainer', 'percentage')),
  commission_percentage DECIMAL(5,2) DEFAULT 8.33,
  mou_status VARCHAR(20) DEFAULT 'drafted' CHECK (mou_status IN ('drafted', 'sent', 'signed', 'expired', 'terminated')),
  mou_start_date DATE,
  mou_expiry_date DATE,
  assigned_bdm_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- LEADS TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name VARCHAR(255) NOT NULL,
  industry VARCHAR(100),
  location VARCHAR(255),
  hr_contact_person VARCHAR(255),
  phone VARCHAR(20),
  email VARCHAR(255),
  status VARCHAR(20) DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'meeting', 'negotiation', 'closed', 'lost')),
  assigned_bdm_id UUID REFERENCES users(id) ON DELETE SET NULL,
  source VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- JOB REQUIREMENTS TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS job_requirements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'on_hold', 'closed')),
  positions INTEGER NOT NULL DEFAULT 1,
  salary VARCHAR(50),
  location VARCHAR(255),
  experience VARCHAR(50),
  skills TEXT[],
  assigned_recruiter_id UUID REFERENCES users(id) ON DELETE SET NULL,
  candidates_submitted INTEGER DEFAULT 0,
  interviews_scheduled INTEGER DEFAULT 0,
  offers INTEGER DEFAULT 0,
  joinings INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- RECRUITERS TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS recruiters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  specialization VARCHAR(100),
  experience_years INTEGER,
  location VARCHAR(255),
  submissions INTEGER DEFAULT 0,
  interviews INTEGER DEFAULT 0,
  offers INTEGER DEFAULT 0,
  joinings INTEGER DEFAULT 0,
  active_jobs INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- FOLLOW-UPS TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS follow_ups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(20) NOT NULL CHECK (type IN ('call', 'email', 'meeting', 'other')),
  due_date TIMESTAMP WITH TIME ZONE NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  assigned_bdm_id UUID REFERENCES users(id) ON DELETE SET NULL,
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  job_id UUID REFERENCES job_requirements(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- INVOICES TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  amount DECIMAL(12,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'paid', 'overdue')),
  due_date DATE NOT NULL,
  paid_date DATE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- ALERTS TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type VARCHAR(50) NOT NULL CHECK (type IN ('mou_expiry', 'payment_overdue', 'sla_breach', 'followup_missed', 'system')),
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  severity VARCHAR(20) DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'danger')),
  read BOOLEAN DEFAULT FALSE,
  related_entity_id UUID,
  related_entity_type VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- COMMISSION RULES TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS commission_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bdm_role VARCHAR(50) NOT NULL,
  min_revenue DECIMAL(12,2) DEFAULT 0,
  max_revenue DECIMAL(12,2),
  commission_rate DECIMAL(5,2) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- SYSTEM CONFIGURATION TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS system_config (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key VARCHAR(100) UNIQUE NOT NULL,
  value TEXT,
  description TEXT,
  category VARCHAR(50),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- AUDIT LOGS TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(50) NOT NULL,
  module VARCHAR(50) NOT NULL,
  entity_id UUID,
  entity_type VARCHAR(50),
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- INDEXES
-- ===================================

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

-- Clients indexes
CREATE INDEX IF NOT EXISTS idx_clients_company_name ON clients(company_name);
CREATE INDEX IF NOT EXISTS idx_clients_assigned_bdm ON clients(assigned_bdm_id);
CREATE INDEX IF NOT EXISTS idx_clients_mou_status ON clients(mou_status);
CREATE INDEX IF NOT EXISTS idx_clients_industry ON clients(industry);

-- Leads indexes
CREATE INDEX IF NOT EXISTS idx_leads_company_name ON leads(company_name);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_assigned_bdm ON leads(assigned_bdm_id);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);

-- Job requirements indexes
CREATE INDEX IF NOT EXISTS idx_jobs_client_id ON job_requirements(client_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON job_requirements(status);
CREATE INDEX IF NOT EXISTS idx_jobs_recruiter ON job_requirements(assigned_recruiter_id);
CREATE INDEX IF NOT EXISTS idx_jobs_created_at ON job_requirements(created_at);

-- Follow-ups indexes
CREATE INDEX IF NOT EXISTS idx_followups_due_date ON follow_ups(due_date);
CREATE INDEX IF NOT EXISTS idx_followups_assigned_bdm ON follow_ups(assigned_bdm_id);
CREATE INDEX IF NOT EXISTS idx_followups_completed ON follow_ups(completed);
CREATE INDEX IF NOT EXISTS idx_followups_type ON follow_ups(type);

-- Invoices indexes
CREATE INDEX IF NOT EXISTS idx_invoices_client_id ON invoices(client_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_due_date ON invoices(due_date);

-- Alerts indexes
CREATE INDEX IF NOT EXISTS idx_alerts_type ON alerts(type);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity);
CREATE INDEX IF NOT EXISTS idx_alerts_read ON alerts(read);
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at);

-- Audit logs indexes
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_module ON audit_logs(module);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);

-- ===================================
-- RLS (ROW LEVEL SECURITY) POLICIES
-- ===================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE recruiters ENABLE ROW LEVEL SECURITY;
ALTER TABLE follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE commission_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper to avoid RLS recursion: admin check in SECURITY DEFINER function
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE phone = (auth.jwt() ->> 'phone') AND role = 'admin'
  );
$$;

-- Users table policies (do NOT use EXISTS (SELECT ... FROM users) here or you get infinite recursion)
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING ((auth.jwt() ->> 'phone') = phone);
CREATE POLICY "Users can insert own profile" ON users FOR INSERT WITH CHECK ((auth.jwt() ->> 'phone') = phone);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING ((auth.jwt() ->> 'phone') = phone);
CREATE POLICY "Admins can view all users" ON users FOR SELECT USING (public.is_admin());
CREATE POLICY "Admins can insert users" ON users FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admins can update users" ON users FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admins can delete users" ON users FOR DELETE USING (public.is_admin());

-- Clients table policies
CREATE POLICY "Authenticated users can view clients" ON clients FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can insert clients" ON clients FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM users WHERE phone = auth.uid()::text AND role = 'admin')
);
CREATE POLICY "Admins can update clients" ON clients FOR UPDATE USING (
  EXISTS (SELECT 1 FROM users WHERE phone = auth.uid()::text AND role = 'admin')
);
CREATE POLICY "Admins can delete clients" ON clients FOR DELETE USING (
  EXISTS (SELECT 1 FROM users WHERE phone = auth.uid()::text AND role = 'admin')
);

-- Similar policies for other tables...
CREATE POLICY "Authenticated users can view leads" ON leads FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage leads" ON leads FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE phone = auth.uid()::text AND role = 'admin')
);

CREATE POLICY "Authenticated users can view job requirements" ON job_requirements FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage job requirements" ON job_requirements FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE phone = auth.uid()::text AND role = 'admin')
);

CREATE POLICY "Authenticated users can view follow-ups" ON follow_ups FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage follow-ups" ON follow_ups FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE phone = auth.uid()::text AND role = 'admin')
);

CREATE POLICY "Authenticated users can view invoices" ON invoices FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage invoices" ON invoices FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE phone = auth.uid()::text AND role = 'admin')
);

CREATE POLICY "Authenticated users can view alerts" ON alerts FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage alerts" ON alerts FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE phone = auth.uid()::text AND role = 'admin')
);

-- ===================================
-- TRIGERS FOR UPDATED_AT
-- ===================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_job_requirements_updated_at BEFORE UPDATE ON job_requirements FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_recruiters_updated_at BEFORE UPDATE ON recruiters FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_follow_ups_updated_at BEFORE UPDATE ON follow_ups FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_commission_rules_updated_at BEFORE UPDATE ON commission_rules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_system_config_updated_at BEFORE UPDATE ON system_config FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ===================================
-- INITIAL SYSTEM CONFIGURATION
-- ===================================

INSERT INTO system_config (key, value, description, category) VALUES
('default_commission_rate', '8.33', 'Default commission rate for BDMs', 'pricing'),
('min_credit_period', '30', 'Minimum credit period in days', 'pricing'),
('max_credit_period', '90', 'Maximum credit period in days', 'pricing'),
('auto_renew_mou', 'true', 'Automatically renew MOUs before expiry', 'mou'),
('email_notifications', 'true', 'Enable email notifications', 'notifications'),
('sms_notifications', 'false', 'Enable SMS notifications', 'notifications'),
('two_factor_auth', 'true', 'Require two-factor authentication', 'security'),
('session_timeout', '30', 'Session timeout in minutes', 'security'),
('audit_logging', 'true', 'Enable audit logging', 'security'),
('data_export', 'true', 'Allow users to export data', 'security'),
('api_access', 'false', 'Enable API endpoints', 'security')
ON CONFLICT (key) DO NOTHING;

-- ===================================
-- DEFAULT COMMISSION RULES
-- ===================================

INSERT INTO commission_rules (bdm_role, min_revenue, max_revenue, commission_rate) VALUES
('Junior BDM', 0, 1000000, 5.00),
('Senior BDM', 1000001, 5000000, 7.00),
('Lead BDM', 5000001, 999999999, 10.00)
ON CONFLICT DO NOTHING;

-- ===================================
-- SAMPLE ADMIN USER (for initial setup)
-- ===================================

-- Note: This will be created when the first admin logs in via the authentication system
-- The phone number will be used as the auth.uid() in Supabase Auth
