-- ===================================
-- UPDATE LEADS TABLE FOR SERVICE INQUIRIES
-- ===================================

-- Add service_type field if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leads' 
        AND column_name = 'service_type'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE leads ADD COLUMN service_type VARCHAR(255);
    END IF;
END $$;

-- Add budget field if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leads' 
        AND column_name = 'budget'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE leads ADD COLUMN budget DECIMAL(12,2);
    END IF;
END $$;

-- Add priority field if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leads' 
        AND column_name = 'priority'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE leads ADD COLUMN priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent'));
    END IF;
END $$;

-- Add preferred_contact_method field if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leads' 
        AND column_name = 'preferred_contact_method'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE leads ADD COLUMN preferred_contact_method VARCHAR(50) DEFAULT 'email' CHECK (preferred_contact_method IN ('email', 'phone', 'whatsapp', 'any'));
    END IF;
END $$;

-- Add expected_timeline field if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leads' 
        AND column_name = 'expected_timeline'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE leads ADD COLUMN expected_timeline VARCHAR(50);
    END IF;
END $$;

-- Update existing leads to have default values
UPDATE leads 
SET 
    service_type = COALESCE(service_type, 'General Inquiry'),
    priority = COALESCE(priority, 'medium'),
    preferred_contact_method = COALESCE(preferred_contact_method, 'email')
WHERE service_type IS NULL OR priority IS NULL OR preferred_contact_method IS NULL;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_leads_service_type ON leads(service_type);
CREATE INDEX IF NOT EXISTS idx_leads_priority ON leads(priority);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);

-- Add comment to explain the fields
COMMENT ON COLUMN leads.service_type IS 'Type of service the lead is interested in (SEO, Digital Marketing, etc.)';
COMMENT ON COLUMN leads.budget IS 'Estimated budget for the service';
COMMENT ON COLUMN leads.priority IS 'Lead priority level for follow-up';
COMMENT ON COLUMN leads.preferred_contact_method IS 'Preferred method of contact for the lead';
COMMENT ON COLUMN leads.expected_timeline IS 'Expected timeline for project completion';

-- ===================================
-- SAMPLE DATA FOR TESTING (OPTIONAL)
-- ===================================

-- Insert sample service inquiry (commented out - uncomment for testing)
-- INSERT INTO leads (
--     company_name, 
--     hr_contact_person, 
--     email, 
--     phone, 
--     service_type, 
--     source, 
--     notes, 
--     priority,
--     budget,
--     expected_timeline,
--     preferred_contact_method,
--     status
-- ) VALUES (
--     'Test Company', 
--     'John Doe', 
--     'john@example.com', 
--     '+1234567890', 
--     'SEO Services', 
--     'Website Services Page', 
--     'Interested in SEO optimization for e-commerce website', 
--     'high',
--     50000.00,
--     '1-2 months',
--     'email',
--     'new'
-- );

SELECT 'Leads table updated successfully for service inquiries!' as result;
