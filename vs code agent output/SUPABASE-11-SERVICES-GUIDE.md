# Supabase 11 Services Integration Guide

## Overview
This guide explains how to update your Supabase `leads` table to support tracking of all 11 JobsNexgen services with proper categorization.

## Files Provided

### 1. `update-supabase-11-services.sql` (Complete)
- Full SQL file with detailed comments
- Includes validation queries and rollback statements
- Best for understanding the complete structure

### 2. `SUPABASE-SQL-QUICK-SETUP.sql` (Quick)
- Minimal SQL - just the essentials
- Best for quick copy-paste into Supabase SQL Editor
- No comments, just execution

## Three New Fields Being Added

### 1. service_type (VARCHAR 255)
**Purpose**: Stores the specific service name requested

**Valid Values** (11 total):
- **Digital Services** (5):
  - `SEO`
  - `Digital Marketing`
  - `Business Automation`
  - `Website Designing`
  - `Mobile App Development`

- **Physical/Professional Services** (6):
  - `Lift Installation`
  - `Facility Services`
  - `Healthcare Support`
  - `Corporate Event Management`
  - `IT & CCTV`
  - `GST Services`

**Example**:
```sql
service_type = 'SEO'
service_type = 'Lift Installation'
```

---

### 2. service_category (VARCHAR 50)
**Purpose**: Categorizes services into digital or physical for easy filtering

**Valid Values**:
- `digital` - For 5 digital services
- `physical` - For 6 professional/physical services

**Default**: 'digital'

**Auto-set by Application**:
- Digital services → category = 'digital'
- Physical services → category = 'physical'

**Example**:
```sql
service_category = 'digital'   -- SEO, Digital Marketing, etc.
service_category = 'physical'  -- Lift Installation, Facility Services, etc.
```

---

### 3. created_from (VARCHAR 100)
**Purpose**: Tracks where the lead originated from

**Recommended Values**:
- `services_page` - From the services page modal form
- `contact_page` - From contact/inquiry page
- `homepage` - From homepage
- `inquiry_form` - From any inquiry form
- `whatsapp` - From WhatsApp message
- `general` - Default/other source

**Default**: 'general'

**Example**:
```sql
created_from = 'services_page'
created_from = 'contact_page'
```

---

## How to Apply These Changes

### Step 1: Open Supabase SQL Editor
1. Log in to Supabase dashboard
2. Navigate to your `jobsnexgen` project
3. Go to **SQL Editor** section

### Step 2: Copy and Execute SQL
Choose one approach:

**Option A - Quick Setup (Recommended)**
- Open `SUPABASE-SQL-QUICK-SETUP.sql`
- Copy all content
- Paste into Supabase SQL Editor
- Click **Execute**

**Option B - Full Setup (Detailed)**
- Open `update-supabase-11-services.sql`
- Copy sections you want (usually Section 1-3)
- Paste into Supabase SQL Editor
- Click **Execute**

### Step 3: Verify Changes
Run this query in SQL Editor to confirm:
```sql
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'leads' 
  AND column_name IN ('service_type', 'service_category', 'created_from')
ORDER BY ordinal_position;
```

**Expected Result**: Should show 3 new columns with correct data types.

---

## Indexes Created (For Performance)

| Index Name | Purpose | Column(s) |
|------------|---------|-----------|
| `idx_leads_service_type` | Fast lookup by service | service_type |
| `idx_leads_service_category` | Filter by digital/physical | service_category |
| `idx_leads_created_from` | Track by source | created_from |
| `idx_leads_service_category_type` | Combined queries | (service_category, service_type) |

These indexes improve query performance when filtering by service information.

---

## Useful Queries After Implementation

### Query 1: Count leads by service type
```sql
SELECT 
  service_type,
  service_category,
  COUNT(*) as lead_count
FROM leads
WHERE service_type IS NOT NULL
GROUP BY service_type, service_category
ORDER BY lead_count DESC;
```

### Query 2: Digital vs Physical breakdown
```sql
SELECT 
  service_category,
  COUNT(*) as total_leads,
  COUNT(DISTINCT service_type) as unique_services
FROM leads
WHERE service_type IS NOT NULL
GROUP BY service_category;
```

### Query 3: Leads from services page
```sql
SELECT 
  id, company_name, hr_contact_person, 
  service_type, service_category, 
  created_at
FROM leads
WHERE created_from = 'services_page'
ORDER BY created_at DESC
LIMIT 50;
```

### Query 4: Digital services leads
```sql
SELECT 
  id, company_name, email, phone, 
  service_type, created_from, created_at
FROM leads
WHERE service_category = 'digital'
ORDER BY created_at DESC;
```

### Query 5: Physical services leads
```sql
SELECT 
  id, company_name, email, phone, 
  service_type, created_from, created_at
FROM leads
WHERE service_category = 'physical'
ORDER BY created_at DESC;
```

---

## Connection with Application Code

### How Data Flows

1. **User clicks "Get Started" on digital service**
   → Modal form opens with service pre-filled

2. **User submits form**
   → Data sent to `/api/service-lead`

3. **ServiceLeadController processes**
   ```php
   $leadData = [
       'service' => 'SEO',                    // → service_type
       'service_category' => 'digital',       // → service_category
       'source' => 'services_page',           // → created_from
       // ... other fields
   ];
   ```

4. **SupabaseService creates lead in Supabase**
   ```php
   $payload = [
       'service_type' => 'SEO',
       'service_category' => 'digital',
       'created_from' => 'services_page',
       // ... other fields
   ];
   Http::post('/rest/v1/leads', $payload);
   ```

5. **Lead stored with all metadata**
   → Available in `leads` table for analysis

---

## If You Need to Modify Existing Leads

### Set category for existing leads by keyword
```sql
-- For leads that might be services-related
UPDATE leads 
SET service_category = 'digital', 
    created_from = 'services_page'
WHERE source LIKE '%seo%' OR source LIKE '%digital%'
  AND service_category IS NULL;
```

### Set default for null records
```sql
UPDATE leads 
SET created_from = 'general' 
WHERE created_from IS NULL;
```

---

## Troubleshooting

### Issue: "Column already exists"
**Solution**: The `IF NOT EXISTS` clause handles this. The script will skip existing columns.

### Issue: "Constraint violation on existing data"
**Solution**: If you have existing data with invalid categories, first clean it:
```sql
UPDATE leads 
SET service_category = 'digital' 
WHERE service_category NOT IN ('digital', 'physical');
```

### Issue: Columns added but not visible
**Solution**: Refresh your Supabase schema or restart the dashboard.

---

## Rollback (If Needed)

To undo all changes:
```sql
-- Remove columns
ALTER TABLE leads DROP COLUMN IF EXISTS service_type;
ALTER TABLE leads DROP COLUMN IF EXISTS service_category;
ALTER TABLE leads DROP COLUMN IF EXISTS created_from;

-- Remove indexes
DROP INDEX IF EXISTS idx_leads_service_type;
DROP INDEX IF EXISTS idx_leads_service_category;
DROP INDEX IF EXISTS idx_leads_created_from;
DROP INDEX IF EXISTS idx_leads_service_category_type;
```

---

## Summary

| Item | Details |
|------|---------|
| **Files** | 2 SQL files provided |
| **New Columns** | 3 (service_type, service_category, created_from) |
| **New Indexes** | 4 (for performance optimization) |
| **Valid Categories** | 'digital' or 'physical' |
| **Known Services** | 11 total (5 digital + 6 physical) |
| **Integration Status** | Ready - application code already supports |

---

**Next Steps**:
1. Run the SQL in Supabase
2. Verify columns exist (use verification query)
3. Test form submission from services page
4. Check leads table to confirm data is being saved

Your 11 services are now fully tracked in Supabase! 🎉
