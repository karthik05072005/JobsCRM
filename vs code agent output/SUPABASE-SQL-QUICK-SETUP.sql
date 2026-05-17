-- ============================================================================
-- SIMPLIFIED VERSION FOR SUPABASE SQL EDITOR
-- Copy and paste everything below into Supabase SQL Editor at once
-- ============================================================================

-- Step 1: Add new columns
ALTER TABLE leads ADD COLUMN IF NOT EXISTS service_type VARCHAR(255);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS service_category VARCHAR(50) DEFAULT 'digital';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS created_from VARCHAR(100) DEFAULT 'general';

-- Step 2: Add constraints
ALTER TABLE leads 
ADD CONSTRAINT check_service_category 
CHECK (service_category IN ('digital', 'physical'));

-- Step 3: Create indexes
CREATE INDEX IF NOT EXISTS idx_leads_service_type ON leads(service_type);
CREATE INDEX IF NOT EXISTS idx_leads_service_category ON leads(service_category);
CREATE INDEX IF NOT EXISTS idx_leads_created_from ON leads(created_from);
CREATE INDEX IF NOT EXISTS idx_leads_service_category_type ON leads(service_category, service_type);

-- Step 4: Verify the changes
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'leads' 
  AND column_name IN ('service_type', 'service_category', 'created_from')
ORDER BY ordinal_position;
