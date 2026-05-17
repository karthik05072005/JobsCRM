-- ===================================
-- SAMPLE DATA FOR JOBSNEXGEN CRM
-- ===================================

-- Insert sample users (BDMs and Recruiters)
INSERT INTO users (id, name, email, phone, role, status) VALUES
('11111111-1111-1111-1111-111111111111', 'Admin User', 'admin@jobsnexgen.com', '+919999999999', 'admin', 'active'),
('22222222-2222-2222-2222-222222222222', 'John Smith', 'john@jobsnexgen.com', '+919999999998', 'bdm', 'active'),
('33333333-3333-3333-3333-333333333333', 'Sarah Johnson', 'sarah@jobsnexgen.com', '+919999999997', 'bdm', 'active'),
('44444444-4444-4444-4444-444444444444', 'Mike Davis', 'mike@jobsnexgen.com', '+919999999996', 'recruiter', 'active'),
('55555555-5555-5555-5555-555555555555', 'Emily Brown', 'emily@jobsnexgen.com', '+919999999995', 'recruiter', 'active')
ON CONFLICT (email) DO NOTHING;

-- Insert sample clients
INSERT INTO clients (company_name, industry, location, hr_contact_person, phone, email, credit_period, pricing_model, commission_percentage, mou_status, mou_start_date, mou_expiry_date, assigned_bdm_id) VALUES
('Tech Corp Solutions', 'IT Services', 'Bangalore', 'Rajesh Kumar', '+918000001001', 'hr@techcorp.com', 30, 'percentage', 8.5, 'signed', '2024-01-01', '2025-12-31', '22222222-2222-2222-2222-222222222222'),
('Global Finance Ltd', 'Banking & Finance', 'Mumbai', 'Priya Sharma', '+918000001002', 'priya@globalfinance.com', 45, 'retainer', 10.0, 'signed', '2024-02-15', '2025-02-14', '22222222-2222-2222-2222-222222222222'),
('Healthcare Plus', 'Healthcare', 'Hyderabad', 'Dr. Anil Reddy', '+918000001003', 'hr@healthcareplus.com', 30, 'per_hire', 8.33, 'sent', '2024-06-01', NULL, '33333333-3333-3333-3333-333333333333'),
('Retail Giants Pvt Ltd', 'Retail', 'Delhi', 'Vikram Singh', '+918000001004', 'hr@retailgiants.com', 30, 'percentage', 7.5, 'drafted', NULL, NULL, '33333333-3333-3333-3333-333333333333'),
('Manufacturing Hub', 'Manufacturing', 'Pune', 'Suresh Patil', '+918000001005', 'hr@mfghub.com', 60, 'retainer', 9.0, 'expired', '2023-01-01', '2024-01-01', '22222222-2222-2222-2222-222222222222')
ON CONFLICT DO NOTHING;

-- Insert sample leads
INSERT INTO leads (company_name, industry, location, hr_contact_person, phone, email, status, assigned_bdm_id, source, notes, service_type, service_category, created_from) VALUES
('Startup Tech', 'IT Startup', 'Bangalore', 'Alex Thomas', '+919000001011', 'alex@startuptech.com', 'new', '22222222-2222-2222-2222-222222222222', 'Website', 'Interested in bulk hiring for tech roles', 'Permanent Staffing', 'digital', 'website'),
('EduLearn Institute', 'Education', 'Chennai', 'Dr. Meera', '+919000001012', 'meera@edulearn.com', 'contacted', '22222222-2222-2222-2222-222222222222', 'Referral', 'Looking for teachers and trainers', 'Temporary Staffing', 'physical', 'referral'),
('LogiTrans Co', 'Logistics', 'Mumbai', 'Kiran Shah', '+919000001013', 'kiran@logitrans.com', 'meeting', '33333333-3333-3333-3333-333333333333', 'LinkedIn', 'Meeting scheduled for next week', 'Permanent Staffing', 'physical', 'linkedin'),
('BuildRight Construction', 'Construction', 'Delhi', 'Raj Gupta', '+919000001014', 'raj@buildright.com', 'negotiation', '33333333-3333-3333-3333-333333333333', 'Cold Call', 'Discussing terms for labor staffing', 'Contract Staffing', 'physical', 'cold_call'),
('DataFlow Analytics', 'Data Analytics', 'Bangalore', 'Sneha Rao', '+919000001015', 'sneha@dataflow.com', 'closed', '22222222-2222-2222-2222-222222222222', 'Website', 'Deal closed successfully!', 'Permanent Staffing', 'digital', 'website'),
('CloudServe IT', 'IT Services', 'Hyderabad', 'Harish K', '+919000001016', 'harish@cloudserve.com', 'lost', '33333333-3333-3333-3333-333333333333', 'Trade Show', 'Went with competitor', 'Permanent Staffing', 'digital', 'event')
ON CONFLICT DO NOTHING;

-- Insert sample job requirements
INSERT INTO job_requirements (client_id, title, description, status, positions, salary, location, experience, skills, assigned_recruiter_id, candidates_submitted, interviews_scheduled, offers, joinings) VALUES
((SELECT id FROM clients WHERE company_name = 'Tech Corp Solutions' LIMIT 1), 'Senior React Developer', 'Looking for experienced React developer', 'open', 5, '15-20 LPA', 'Bangalore', '3-5 years', ARRAY['React', 'TypeScript', 'Node.js'], '44444444-4444-4444-4444-444444444444', 3, 2, 1, 0),
((SELECT id FROM clients WHERE company_name = 'Tech Corp Solutions' LIMIT 1), 'Python Data Engineer', 'Data engineering role', 'open', 3, '18-25 LPA', 'Bangalore', '4-6 years', ARRAY['Python', 'AWS', 'SQL'], '55555555-5555-5555-5555-555555555555', 2, 1, 0, 0),
((SELECT id FROM clients WHERE company_name = 'Global Finance Ltd' LIMIT 1), 'Investment Analyst', 'Financial analysis role', 'open', 2, '12-18 LPA', 'Mumbai', '2-4 years', ARRAY['Excel', 'Financial Modeling', 'Python'], '44444444-4444-4444-4444-444444444444', 4, 3, 1, 1),
((SELECT id FROM clients WHERE company_name = 'Global Finance Ltd' LIMIT 1), 'Risk Manager', 'Risk management position', 'on_hold', 1, '20-30 LPA', 'Mumbai', '5-8 years', ARRAY['Risk Analysis', 'Compliance', 'SAS'], NULL, 0, 0, 0, 0),
((SELECT id FROM clients WHERE company_name = 'Healthcare Plus' LIMIT 1), 'Medical Coders', 'Medical coding specialists', 'open', 10, '4-8 LPA', 'Hyderabad', '1-3 years', ARRAY['Medical Coding', 'ICD-10', 'CPT'], '55555555-5555-5555-5555-555555555555', 6, 4, 2, 1)
ON CONFLICT DO NOTHING;

-- Insert sample follow-ups
INSERT INTO follow_ups (title, description, type, due_date, completed, assigned_bdm_id, client_id, lead_id) VALUES
('Follow up with Tech Corp', 'Discuss next round of interviews', 'call', NOW() + INTERVAL '1 day', false, '22222222-2222-2222-2222-222222222222', (SELECT id FROM clients WHERE company_name = 'Tech Corp Solutions' LIMIT 1), NULL),
('Client meeting - Global Finance', 'Quarterly review meeting', 'meeting', NOW() + INTERVAL '3 days', false, '22222222-2222-2222-2222-222222222222', (SELECT id FROM clients WHERE company_name = 'Global Finance Ltd' LIMIT 1), NULL),
('Send proposal - Startup Tech', 'Send pricing proposal', 'email', NOW() + INTERVAL '2 days', false, '22222222-2222-2222-2222-222222222222', NULL, (SELECT id FROM leads WHERE company_name = 'Startup Tech' LIMIT 1)),
('Contract discussion - BuildRight', 'Discuss contract terms', 'call', NOW() - INTERVAL '1 day', true, '33333333-3333-3333-3333-333333333333', NULL, (SELECT id FROM leads WHERE company_name = 'BuildRight Construction' LIMIT 1))
ON CONFLICT DO NOTHING;

-- Insert sample invoices
INSERT INTO invoices (invoice_number, client_id, amount, status, due_date, paid_date, description) VALUES
('INV-2024-0001', (SELECT id FROM clients WHERE company_name = 'Tech Corp Solutions' LIMIT 1), 85000, 'paid', '2024-02-28', '2024-02-25', 'React Developer placement fee'),
('INV-2024-0002', (SELECT id FROM clients WHERE company_name = 'Tech Corp Solutions' LIMIT 1), 51000, 'paid', '2024-03-31', '2024-03-28', 'Python Engineer placement fee'),
('INV-2024-0003', (SELECT id FROM clients WHERE company_name = 'Global Finance Ltd' LIMIT 1), 120000, 'paid', '2024-04-15', '2024-04-10', 'Investment Analyst placement fee'),
('INV-2024-0004', (SELECT id FROM clients WHERE company_name = 'Global Finance Ltd' LIMIT 1), 60000, 'pending', '2024-05-31', NULL, 'Risk Manager placement fee'),
('INV-2024-0005', (SELECT id FROM clients WHERE company_name = 'Healthcare Plus' LIMIT 1), 25000, 'overdue', '2024-04-30', NULL, 'Medical Coders placement fee')
ON CONFLICT (invoice_number) DO NOTHING;

-- Insert sample alerts
INSERT INTO alerts (type, title, message, severity, read, related_entity_id, related_entity_type) VALUES
('mou_expiry', 'MOU Expiring Soon', 'Manufacturing Hub MOU expires in 30 days', 'warning', false, (SELECT id FROM clients WHERE company_name = 'Manufacturing Hub' LIMIT 1), 'client'),
('payment_overdue', 'Payment Overdue', 'Invoice INV-2024-0005 is overdue by 30 days', 'danger', false, (SELECT id FROM invoices WHERE invoice_number = 'INV-2024-0005' LIMIT 1), 'invoice'),
('sla_breach', 'SLA Warning', 'Risk Manager position SLA breached', 'warning', false, NULL, 'job'),
('followup_missed', 'Follow-up Missed', 'Follow-up with BuildRight Construction was missed', 'info', true, NULL, 'followup'),
('system', 'System Update', 'CRM system updated to version 2.0', 'info', false, NULL, 'system')
ON CONFLICT DO NOTHING;

-- Verify data was inserted
SELECT 'Users:' as table_name, COUNT(*) as count FROM users
UNION ALL
SELECT 'Clients:', COUNT(*) FROM clients
UNION ALL
SELECT 'Leads:', COUNT(*) FROM leads
UNION ALL
SELECT 'Job Requirements:', COUNT(*) FROM job_requirements
UNION ALL
SELECT 'Follow-ups:', COUNT(*) FROM follow_ups
UNION ALL
SELECT 'Invoices:', COUNT(*) FROM invoices
UNION ALL
SELECT 'Alerts:', COUNT(*) FROM alerts;
