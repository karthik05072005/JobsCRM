# Supabase Live Schema

Generated on: 2026-03-03T07:35:14.406Z

## Table: `job_requirements`

| Column | Type | Format | Description |
|--------|------|--------|-------------|
| id | string | uuid | Note: This is a Primary Key.<pk/> |
| client_id | string | uuid | Note: This is a Foreign Key to `clients.id`.<fk table='clients' column='id'/> |
| title | string | character varying | - |
| description | string | text | - |
| status | string | character varying | - |
| positions | integer | integer | - |
| salary | string | character varying | - |
| location | string | character varying | - |
| experience | string | character varying | - |
| skills | array | text[] | - |
| assigned_recruiter_id | string | uuid | Note: This is a Foreign Key to `users.id`.<fk table='users' column='id'/> |
| candidates_submitted | integer | integer | - |
| interviews_scheduled | integer | integer | - |
| offers | integer | integer | - |
| joinings | integer | integer | - |
| created_at | string | timestamp with time zone | - |
| updated_at | string | timestamp with time zone | - |

## Table: `commission_rules`

| Column | Type | Format | Description |
|--------|------|--------|-------------|
| id | string | uuid | Note: This is a Primary Key.<pk/> |
| bdm_role | string | character varying | - |
| min_revenue | number | numeric | - |
| max_revenue | number | numeric | - |
| commission_rate | number | numeric | - |
| is_active | boolean | boolean | - |
| created_at | string | timestamp with time zone | - |
| updated_at | string | timestamp with time zone | - |

## Table: `leads`

| Column | Type | Format | Description |
|--------|------|--------|-------------|
| id | string | uuid | Note: This is a Primary Key.<pk/> |
| company_name | string | character varying | - |
| industry | string | character varying | - |
| location | string | character varying | - |
| hr_contact_person | string | character varying | - |
| phone | string | character varying | - |
| email | string | character varying | - |
| status | string | character varying | - |
| assigned_bdm_id | string | uuid | Note: This is a Foreign Key to `users.id`.<fk table='users' column='id'/> |
| source | string | character varying | - |
| notes | string | text | - |
| created_at | string | timestamp with time zone | - |
| updated_at | string | timestamp with time zone | - |
| service_type | string | character varying | Type of service the lead is interested in (SEO, Digital Marketing, etc.) |
| budget | number | numeric | Estimated budget for the service |
| priority | string | character varying | Lead priority level for follow-up |
| preferred_contact_method | string | character varying | Preferred method of contact for the lead |
| expected_timeline | string | character varying | Expected timeline for project completion |
| service_category | string | character varying | - |
| created_from | string | character varying | - |

## Table: `jobs`

| Column | Type | Format | Description |
|--------|------|--------|-------------|
| id | string | uuid | Note: This is a Primary Key.<pk/> |
| title | string | character varying | - |
| description | string | text | - |
| client_id | string | uuid | Note: This is a Foreign Key to `clients.id`.<fk table='clients' column='id'/> |
| assigned_bdm_id | string | uuid | Note: This is a Foreign Key to `users.id`.<fk table='users' column='id'/> |
| assigned_recruiter_id | string | uuid | Note: This is a Foreign Key to `users.id`.<fk table='users' column='id'/> |
| location | string | character varying | - |
| experience_min | integer | integer | - |
| experience_max | integer | integer | - |
| salary_min | number | numeric | - |
| salary_max | number | numeric | - |
| status | string | character varying | - |
| created_at | string | timestamp with time zone | - |
| updated_at | string | timestamp with time zone | - |

## Table: `clients`

| Column | Type | Format | Description |
|--------|------|--------|-------------|
| id | string | uuid | Note: This is a Primary Key.<pk/> |
| company_name | string | character varying | - |
| industry | string | character varying | - |
| location | string | character varying | - |
| hr_contact_person | string | character varying | - |
| phone | string | character varying | - |
| email | string | character varying | - |
| credit_period | integer | integer | - |
| pricing_model | string | character varying | - |
| commission_percentage | number | numeric | - |
| mou_status | string | character varying | - |
| mou_start_date | string | date | - |
| mou_expiry_date | string | date | - |
| assigned_bdm_id | string | uuid | Note: This is a Foreign Key to `users.id`.<fk table='users' column='id'/> |
| created_at | string | timestamp with time zone | - |
| updated_at | string | timestamp with time zone | - |

## Table: `candidates`

| Column | Type | Format | Description |
|--------|------|--------|-------------|
| id | string | uuid | Note: This is a Primary Key.<pk/> |
| name | string | character varying | - |
| email | string | character varying | - |
| phone | string | character varying | - |
| current_company | string | character varying | - |
| current_position | string | character varying | - |
| experience_years | integer | integer | - |
| skills | array | text[] | - |
| resume_url | string | text | - |
| status | string | character varying | - |
| created_at | string | timestamp with time zone | - |
| updated_at | string | timestamp with time zone | - |

## Table: `recruiters`

| Column | Type | Format | Description |
|--------|------|--------|-------------|
| id | string | uuid | Note: This is a Primary Key.<pk/> |
| user_id | string | uuid | Note: This is a Foreign Key to `users.id`.<fk table='users' column='id'/> |
| specialization | string | character varying | - |
| experience_years | integer | integer | - |
| location | string | character varying | - |
| submissions | integer | integer | - |
| interviews | integer | integer | - |
| offers | integer | integer | - |
| joinings | integer | integer | - |
| active_jobs | integer | integer | - |
| created_at | string | timestamp with time zone | - |
| updated_at | string | timestamp with time zone | - |

## Table: `invoices`

| Column | Type | Format | Description |
|--------|------|--------|-------------|
| id | string | uuid | Note: This is a Primary Key.<pk/> |
| invoice_number | string | character varying | - |
| client_id | string | uuid | Note: This is a Foreign Key to `clients.id`.<fk table='clients' column='id'/> |
| amount | number | numeric | - |
| status | string | character varying | - |
| due_date | string | date | - |
| paid_date | string | date | - |
| description | string | text | - |
| created_at | string | timestamp with time zone | - |
| updated_at | string | timestamp with time zone | - |

## Table: `users`

| Column | Type | Format | Description |
|--------|------|--------|-------------|
| id | string | uuid | Note: This is a Primary Key.<pk/> |
| name | string | character varying | - |
| email | string | character varying | - |
| phone | string | character varying | - |
| role | string | character varying | - |
| status | string | character varying | - |
| avatar_url | string | text | - |
| created_at | string | timestamp with time zone | - |
| updated_at | string | timestamp with time zone | - |

## Table: `follow_ups`

| Column | Type | Format | Description |
|--------|------|--------|-------------|
| id | string | uuid | Note: This is a Primary Key.<pk/> |
| title | string | character varying | - |
| description | string | text | - |
| type | string | character varying | - |
| due_date | string | timestamp with time zone | - |
| completed | boolean | boolean | - |
| assigned_bdm_id | string | uuid | Note: This is a Foreign Key to `users.id`.<fk table='users' column='id'/> |
| client_id | string | uuid | Note: This is a Foreign Key to `clients.id`.<fk table='clients' column='id'/> |
| lead_id | string | uuid | Note: This is a Foreign Key to `leads.id`.<fk table='leads' column='id'/> |
| job_id | string | uuid | Note: This is a Foreign Key to `job_requirements.id`.<fk table='job_requirements' column='id'/> |
| created_at | string | timestamp with time zone | - |
| updated_at | string | timestamp with time zone | - |

## Table: `system_config`

| Column | Type | Format | Description |
|--------|------|--------|-------------|
| id | string | uuid | Note: This is a Primary Key.<pk/> |
| key | string | character varying | - |
| value | string | text | - |
| description | string | text | - |
| category | string | character varying | - |
| is_active | boolean | boolean | - |
| created_at | string | timestamp with time zone | - |
| updated_at | string | timestamp with time zone | - |

## Table: `alerts`

| Column | Type | Format | Description |
|--------|------|--------|-------------|
| id | string | uuid | Note: This is a Primary Key.<pk/> |
| type | string | character varying | - |
| title | string | character varying | - |
| message | string | text | - |
| severity | string | character varying | - |
| read | boolean | boolean | - |
| related_entity_id | string | uuid | - |
| related_entity_type | string | character varying | - |
| created_at | string | timestamp with time zone | - |

## Table: `audit_logs`

| Column | Type | Format | Description |
|--------|------|--------|-------------|
| id | string | uuid | Note: This is a Primary Key.<pk/> |
| user_id | string | uuid | Note: This is a Foreign Key to `users.id`.<fk table='users' column='id'/> |
| action | string | character varying | - |
| module | string | character varying | - |
| entity_id | string | uuid | - |
| entity_type | string | character varying | - |
| old_values | any | jsonb | - |
| new_values | any | jsonb | - |
| ip_address | string | inet | - |
| user_agent | string | text | - |
| created_at | string | timestamp with time zone | - |

