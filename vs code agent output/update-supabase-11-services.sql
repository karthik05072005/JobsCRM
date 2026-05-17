-- ============================================================================
-- Supabase Leads Table - Update for 11 Services Integration
-- Date: February 27, 2026
-- Purpose: Add service tracking fields for digital and professional services
-- ============================================================================

-- ============================================================================
-- SECTION 1: ADD SERVICE-RELATED COLUMNS
-- ============================================================================

-- Add service_type column if it doesn't exist
ALTER TABLE leads ADD COLUMN IF NOT EXISTS service_type VARCHAR(255);
COMMENT ON COLUMN leads.service_type IS 'Specific service name (e.g., SEO, Lift Installation, Digital Marketing, Website Designing, Mobile App Development, Facility Services, Healthcare Support, Corporate Events, IT & CCTV, GST Services)';

-- Add service_category column if it doesn't exist
ALTER TABLE leads ADD COLUMN IF NOT EXISTS service_category VARCHAR(50) DEFAULT 'digital';
COMMENT ON COLUMN leads.service_category IS 'Service category: digital (5 services) or physical (6 services)';

-- Valid service_category values:
-- - digital: SEO, Digital Marketing, Business Automation, Website Designing, Mobile App Development
-- - physical: Lift Installation, Facility Services, Healthcare Support, Corporate Events, IT & CCTV, GST Services

-- Add created_from column if it doesn't exist
ALTER TABLE leads ADD COLUMN IF NOT EXISTS created_from VARCHAR(100) DEFAULT 'general';
COMMENT ON COLUMN leads.created_from IS 'Source of lead creation (services_page, contact_page, inquiry_form, homepage, etc.)';

-- ============================================================================
-- SECTION 2: ADD CONSTRAINT FOR SERVICE_CATEGORY VALUES
-- ============================================================================

-- Add check constraint for valid service categories
ALTER TABLE leads 
ADD CONSTRAINT check_service_category 
CHECK (service_category IN ('digital', 'physical')) 
NOT VALID;

-- Validate the constraint
ALTER TABLE leads VALIDATE CONSTRAINT check_service_category;

-- ============================================================================
-- SECTION 3: CREATE INDEXES FOR PERFORMANCE
-- ============================================================================

-- Index on service_type for quick filtering by service
CREATE INDEX IF NOT EXISTS idx_leads_service_type ON leads(service_type);
COMMENT ON INDEX idx_leads_service_type IS 'Index for fast queries filtering by specific service type';

-- Index on service_category for digital vs physical categorization
CREATE INDEX IF NOT EXISTS idx_leads_service_category ON leads(service_category);
COMMENT ON INDEX idx_leads_service_category IS 'Index for fast queries filtering by service category';

-- Index on created_from for tracking lead sources
CREATE INDEX IF NOT EXISTS idx_leads_created_from ON leads(created_from);
COMMENT ON INDEX idx_leads_created_from IS 'Index for tracking leads by their creation source';

-- Composite index for service tracking analytics
CREATE INDEX IF NOT EXISTS idx_leads_service_category_type ON leads(service_category, service_type);
COMMENT ON INDEX idx_leads_service_category_type IS 'Composite index for analyzing services by category and type';

-- ============================================================================
-- SECTION 4: VALID SERVICE VALUES REFERENCE
-- ============================================================================

-- DIGITAL SERVICES (5 total)
-- 1. SEO (Search Engine Optimization)
-- 2. Digital Marketing (Social media, email campaigns, paid advertising)
-- 3. Business Automation (Workflow automation, systems integration)
-- 4. Website Designing (Custom website development)
-- 5. Mobile App Development (iOS/Android app creation)

-- PHYSICAL/PROFESSIONAL SERVICES (6 total)
-- 1. Lift Installation (Elevator installation and maintenance)
-- 2. Facility Services (Building and facility management)
-- 3. Healthcare Support (Healthcare staffing and support)
-- 4. Corporate Event Management (Event planning and management)
-- 5. IT & CCTV Services (IT infrastructure and security systems)
-- 6. GST Services (Tax and GST compliance)

-- ============================================================================
-- SECTION 5: SAMPLE QUERIES FOR VALIDATION
-- ============================================================================

-- View all columns including new ones
-- SELECT id, company_name, hr_contact_person, email, phone, service_type, service_category, created_from, status, created_at 
-- FROM leads 
-- ORDER BY created_at DESC 
-- LIMIT 10;

-- Count leads by service category
-- SELECT 
--   service_category,
--   COUNT(*) as total_leads,
--   COUNT(DISTINCT service_type) as unique_services
-- FROM leads
-- WHERE service_type IS NOT NULL
-- GROUP BY service_category;

-- Count leads by specific service type
-- SELECT 
--   service_type,
--   service_category,
--   COUNT(*) as lead_count
-- FROM leads
-- WHERE service_type IS NOT NULL
-- GROUP BY service_type, service_category
-- ORDER BY lead_count DESC;

-- Count leads by creation source
-- SELECT 
--   created_from,
--   COUNT(*) as lead_count,
--   COUNT(DISTINCT service_type) as services_count
-- FROM leads
-- WHERE created_from IS NOT NULL
-- GROUP BY created_from
-- ORDER BY lead_count DESC;

-- Find leads from services_page for digital services
-- SELECT 
--   id, company_name, hr_contact_person, service_type, 
--   service_category, created_from, created_at
-- FROM leads
-- WHERE created_from = 'services_page' 
--   AND service_category = 'digital'
-- ORDER BY created_at DESC;

-- Find leads from services_page for physical services
-- SELECT 
--   id, company_name, hr_contact_person, service_type, 
--   service_category, created_from, created_at
-- FROM leads
-- WHERE created_from = 'services_page' 
--   AND service_category = 'physical'
-- ORDER BY created_at DESC;

-- ============================================================================
-- SECTION 6: VALIDATION CHECKS
-- ============================================================================

-- Verify new columns exist and have correct data types
-- SELECT 
--   column_name, 
--   data_type, 
--   column_default,
--   is_nullable
-- FROM information_schema.columns
-- WHERE table_name = 'leads'
--   AND column_name IN ('service_type', 'service_category', 'created_from')
-- ORDER BY ordinal_position;

-- Verify indexes were created
-- SELECT indexname, tablename, indexdef
-- FROM pg_indexes
-- WHERE tablename = 'leads'
--   AND indexname LIKE 'idx_leads_service%'
-- ORDER BY indexname;

-- ============================================================================
-- SECTION 7: MIGRATION NOTES
-- ============================================================================

-- If you have existing leads with service information:
-- 
-- 1. UPDATE leads from digital services (contact form):
--    UPDATE leads 
--    SET service_category = 'digital', 
--        created_from = 'services_page'
--    WHERE created_from LIKE '%contact%' OR created_from LIKE '%digital%';
--
-- 2. UPDATE leads from professional services:
--    UPDATE leads 
--    SET service_category = 'physical', 
--        created_from = 'services_page'
--    WHERE created_from LIKE '%facility%' OR created_from LIKE '%lift%' OR created_from LIKE '%healthcare%';
--
-- 3. SET default created_from for existing records:
--    UPDATE leads 
--    SET created_from = 'general' 
--    WHERE created_from IS NULL;
--
-- 4. SET default service_category for existing records:
--    UPDATE leads 
--    SET service_category = 'digital' 
--    WHERE service_category IS NULL;

-- ============================================================================
-- SECTION 8: ROLLBACK STATEMENTS (If needed)
-- ============================================================================

-- To remove added columns (if rollback is needed):
-- ALTER TABLE leads DROP COLUMN IF EXISTS service_type;
-- ALTER TABLE leads DROP COLUMN IF EXISTS service_category;
-- ALTER TABLE leads DROP COLUMN IF EXISTS created_from;

-- To remove created indexes (if rollback is needed):
-- DROP INDEX IF EXISTS idx_leads_service_type;
-- DROP INDEX IF EXISTS idx_leads_service_category;
-- DROP INDEX IF EXISTS idx_leads_created_from;
-- DROP INDEX IF EXISTS idx_leads_service_category_type;

-- ============================================================================
-- SECTION 9: SUMMARY OF CHANGES
-- ============================================================================

-- NEW COLUMNS ADDED:
-- 1. service_type (VARCHAR 255)
--    - Stores the specific service name
--    - Examples: "SEO", "Lift Installation", "Digital Marketing"
--    - Allows filtering by specific service
--
-- 2. service_category (VARCHAR 50)
--    - Categorizes services into digital or physical
--    - Value: 'digital' or 'physical'
--    - Default: 'digital'
--    - Constraint: CHECK constraint to ensure valid values
--
-- 3. created_from (VARCHAR 100)
--    - Tracks the source of lead creation
--    - Examples: 'services_page', 'contact_page', 'inquiry_form', 'general'
--    - Default: 'general'
--    - Helps identify lead generation channel
--
-- NEW INDEXES ADDED:
-- 1. idx_leads_service_type
--    - For fast filtering by service type
--    - Improves performance of queries like:
--      WHERE service_type = 'SEO'
--
-- 2. idx_leads_service_category
--    - For fast categorization queries
--    - Improves performance of queries like:
--      WHERE service_category = 'digital'
--
-- 3. idx_leads_created_from
--    - For tracking leads by source
--    - Improves performance of queries like:
--      WHERE created_from = 'services_page'
--
-- 4. idx_leads_service_category_type
--    - Composite index for combined queries
--    - Improves performance of queries like:
--      WHERE service_category = 'digital' AND service_type = 'SEO'

-- ============================================================================
-- END OF UPDATE SCRIPT
-- ============================================================================
