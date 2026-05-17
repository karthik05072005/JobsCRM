-- ===================================
-- FULL DATA FIX FOR JOBSNEXGEN CRM
-- Run this in Supabase Dashboard → SQL Editor
-- ===================================

-- STEP 1: Fix clients - update "drafted" to "signed" so they show as Active
UPDATE clients 
SET mou_status = 'signed', 
    mou_start_date = '2024-01-01', 
    mou_expiry_date = '2025-12-31'
WHERE mou_status = 'drafted';

-- STEP 2: Insert missing clients if they don't exist yet
INSERT INTO clients (company_name, industry, location, hr_contact_person, phone, email, credit_period, pricing_model, commission_percentage, mou_status, mou_start_date, mou_expiry_date)
VALUES
  ('Tech Corp Solutions', 'IT Services', 'Bangalore', 'Rajesh Kumar', '+918000001001', 'hr@techcorp.com', 30, 'percentage', 8.5, 'signed', '2024-01-01', '2025-12-31'),
  ('Global Finance Ltd', 'Banking & Finance', 'Mumbai', 'Priya Sharma', '+918000001002', 'priya@globalfinance.com', 45, 'retainer', 10.0, 'signed', '2024-02-15', '2025-02-14'),
  ('Healthcare Plus', 'Healthcare', 'Hyderabad', 'Dr. Anil Reddy', '+918000001003', 'hr@healthcareplus.com', 30, 'per_hire', 8.33, 'signed', '2024-06-01', '2025-06-01'),
  ('Manufacturing Hub', 'Manufacturing', 'Pune', 'Suresh Patil', '+918000001005', 'hr@mfghub.com', 60, 'retainer', 9.0, 'signed', '2024-01-01', '2025-01-01')
ON CONFLICT (email) DO UPDATE SET mou_status = 'signed', mou_start_date = '2024-01-01', mou_expiry_date = '2025-12-31';

-- STEP 3: Insert missing leads
INSERT INTO leads (company_name, industry, location, hr_contact_person, phone, email, status, source, notes, service_type, service_category, created_from)
VALUES
  ('Startup Tech', 'IT Startup', 'Bangalore', 'Alex Thomas', '+919000001011', 'alex@startuptech.com', 'new', 'Website', 'Interested in bulk hiring for tech roles', 'Permanent Staffing', 'digital', 'website'),
  ('EduLearn Institute', 'Education', 'Chennai', 'Dr. Meera', '+919000001012', 'meera@edulearn.com', 'contacted', 'Referral', 'Looking for teachers and trainers', 'Temporary Staffing', 'physical', 'referral'),
  ('LogiTrans Co', 'Logistics', 'Mumbai', 'Kiran Shah', '+919000001013', 'kiran@logitrans.com', 'meeting', 'LinkedIn', 'Meeting scheduled for next week', 'Permanent Staffing', 'physical', 'linkedin'),
  ('BuildRight Construction', 'Construction', 'Delhi', 'Raj Gupta', '+919000001014', 'raj@buildright.com', 'negotiation', 'Cold Call', 'Discussing terms for labor staffing', 'Contract Staffing', 'physical', 'cold_call'),
  ('DataFlow Analytics', 'Data Analytics', 'Bangalore', 'Sneha Rao', '+919000001015', 'sneha@dataflow.com', 'closed', 'Website', 'Deal closed successfully!', 'Permanent Staffing', 'digital', 'website'),
  ('CloudServe IT', 'IT Services', 'Hyderabad', 'Harish K', '+919000001016', 'harish@cloudserve.com', 'lost', 'Trade Show', 'Went with competitor', 'Permanent Staffing', 'digital', 'event')
ON CONFLICT DO NOTHING;

-- STEP 4: Insert invoices
INSERT INTO invoices (invoice_number, client_id, amount, status, due_date, paid_date, description)
VALUES
  ('INV-2024-0001', (SELECT id FROM clients WHERE email = 'hr@techcorp.com' LIMIT 1), 85000, 'paid', '2024-02-28', '2024-02-25', 'React Developer placement fee'),
  ('INV-2024-0002', (SELECT id FROM clients WHERE email = 'hr@techcorp.com' LIMIT 1), 51000, 'paid', '2024-03-31', '2024-03-28', 'Python Engineer placement fee'),
  ('INV-2024-0003', (SELECT id FROM clients WHERE email = 'priya@globalfinance.com' LIMIT 1), 120000, 'paid', '2024-04-15', '2024-04-10', 'Investment Analyst placement fee'),
  ('INV-2024-0004', (SELECT id FROM clients WHERE email = 'priya@globalfinance.com' LIMIT 1), 60000, 'pending', '2024-05-31', NULL, 'Risk Manager placement fee'),
  ('INV-2024-0005', (SELECT id FROM clients WHERE email = 'hr@healthcareplus.com' LIMIT 1), 25000, 'overdue', '2024-04-30', NULL, 'Medical Coders placement fee'),
  ('INV-2024-0006', (SELECT id FROM clients WHERE email = 'hr@techcorp.com' LIMIT 1), 95000, 'paid', '2024-06-30', '2024-06-28', 'Senior Developer placement fee'),
  ('INV-2024-0007', (SELECT id FROM clients WHERE email = 'hr@mfghub.com' LIMIT 1), 42000, 'paid', '2024-07-31', '2024-07-29', 'Operations Manager placement fee'),
  ('INV-2024-0008', (SELECT id FROM clients WHERE email = 'priya@globalfinance.com' LIMIT 1), 78000, 'pending', '2024-08-31', NULL, 'Finance Manager placement fee')
ON CONFLICT (invoice_number) DO NOTHING;

-- STEP 5: Insert alerts
INSERT INTO alerts (type, title, message, severity, read, related_entity_type)
VALUES
  ('mou_expiry', 'MOU Expiring Soon', 'Global Finance Ltd MOU expires in 30 days', 'warning', false, 'client'),
  ('payment_overdue', 'Payment Overdue', 'Invoice INV-2024-0005 is overdue by 30 days', 'danger', false, 'invoice'),
  ('sla_breach', 'SLA Warning', 'Risk Manager position SLA breached', 'warning', false, 'job'),
  ('followup_missed', 'Follow-up Missed', 'Follow-up with BuildRight Construction was missed', 'info', true, 'followup'),
  ('system', 'System Update', 'CRM system updated to latest version', 'info', false, 'system')
ON CONFLICT DO NOTHING;

-- STEP 6: Insert follow-ups
INSERT INTO follow_ups (title, description, type, due_date, completed)
VALUES
  ('Follow up with Tech Corp', 'Discuss next round of interviews', 'call', NOW() + INTERVAL '1 day', false),
  ('Client meeting - Global Finance', 'Quarterly review meeting', 'meeting', NOW() + INTERVAL '3 days', false),
  ('Send proposal - Startup Tech', 'Send pricing proposal', 'email', NOW() + INTERVAL '2 days', false),
  ('Contract discussion - BuildRight', 'Discuss contract terms', 'call', NOW() - INTERVAL '1 day', true),
  ('Review Healthcare Plus requirements', 'Check on medical coder requirements', 'call', NOW() + INTERVAL '5 days', false)
ON CONFLICT DO NOTHING;

-- STEP 7: Verify all data counts
SELECT 'clients' as table_name, COUNT(*) as count FROM clients
UNION ALL SELECT 'leads', COUNT(*) FROM leads
UNION ALL SELECT 'invoices', COUNT(*) FROM invoices
UNION ALL SELECT 'alerts', COUNT(*) FROM alerts
UNION ALL SELECT 'follow_ups', COUNT(*) FROM follow_ups
UNION ALL SELECT 'job_requirements', COUNT(*) FROM job_requirements;
