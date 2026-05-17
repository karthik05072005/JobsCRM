-- ===================================
-- JOBSNEXGEN CRM DATABASE SETUP (SAFE VERSION)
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
  contact_person VARCHAR(255),
  phone VARCHAR(20),
  email VARCHAR(255),
  requirement TEXT,
  budget DECIMAL(12,2),
  status VARCHAR(20) DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'lost')),
  source VARCHAR(50),
  assigned_bdm_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- JOBS TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  assigned_bdm_id UUID REFERENCES users(id) ON DELETE SET NULL,
  assigned_recruiter_id UUID REFERENCES users(id) ON DELETE SET NULL,
  location VARCHAR(255),
  experience_min INTEGER,
  experience_max INTEGER,
  salary_min DECIMAL(12,2),
  salary_max DECIMAL(12,2),
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'closed', 'on_hold')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- CANDIDATES TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS candidates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  current_company VARCHAR(255),
  current_position VARCHAR(255),
  experience_years INTEGER,
  skills TEXT[],
  resume_url TEXT,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'placed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- INDEXES FOR PERFORMANCE
-- ===================================
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_clients_bdm ON clients(assigned_bdm_id);
CREATE INDEX IF NOT EXISTS idx_leads_bdm ON leads(assigned_bdm_id);
CREATE INDEX IF NOT EXISTS idx_jobs_client ON jobs(client_id);
CREATE INDEX IF NOT EXISTS idx_jobs_recruiter ON jobs(assigned_recruiter_id);

-- ===================================
-- RLS (ROW LEVEL SECURITY) - SAFE VERSION
-- ===================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Admins can do everything" ON users;
DROP POLICY IF EXISTS "Authenticated users can manage data" ON clients;
DROP POLICY IF EXISTS "Authenticated users can manage data" ON leads;
DROP POLICY IF EXISTS "Authenticated users can manage data" ON jobs;
DROP POLICY IF EXISTS "Authenticated users can manage data" ON candidates;

-- Create new policies
-- Allow authenticated users to manage users table
CREATE POLICY "Allow authenticated users to manage users" ON users
  FOR ALL USING (auth.role() = 'authenticated');

-- Allow authenticated users to manage clients table
CREATE POLICY "Allow authenticated users to manage clients" ON clients
  FOR ALL USING (auth.role() = 'authenticated');

-- Allow authenticated users to manage leads table
CREATE POLICY "Allow authenticated users to manage leads" ON leads
  FOR ALL USING (auth.role() = 'authenticated');

-- Allow authenticated users to manage jobs table
CREATE POLICY "Allow authenticated users to manage jobs" ON jobs
  FOR ALL USING (auth.role() = 'authenticated');

-- Allow authenticated users to manage candidates table
CREATE POLICY "Allow authenticated users to manage candidates" ON candidates
  FOR ALL USING (auth.role() = 'authenticated');
