# JobsNexgen ↔ CRM Dashboard (Supabase) Connection

This CRM dashboard reads from the **same Supabase project** as the JobsNexgen Laravel site. Data flows one way: **JobsNexgen → Supabase → CRM**.

- **JobsNexgen** (Laravel, this server or your host): companies post jobs; Laravel syncs **clients** and **job_requirements** to Supabase.
- **CRM dashboard** (React, deploy on **Vercel** or elsewhere): uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to read/write the same Supabase tables.

No direct link between the two codebases; both talk to Supabase only.

---

## Supabase tables used

| Table              | Written by        | Read by   | Purpose |
|--------------------|-------------------|-----------|---------|
| `clients`          | JobsNexgen, CRM   | CRM       | Companies (from job posts + CRM-created) |
| `job_requirements` | JobsNexgen, CRM   | CRM       | Job openings (from job posts + CRM-created) |
| `leads`            | JobsNexgen        | CRM       | Service inquiry leads from website |

---

## Schema alignment

### `clients`

- **JobsNexgen** sends only: `company_name`, `email`, `phone`, `location`.
- **CRM** expects (see `DatabaseClient` in `src/lib/supabase-client.ts`): `id`, `company_name`, `email`, `phone`, `location`, `industry`, `hr_contact_person`, `credit_period`, `pricing_model`, `commission_percentage`, `mou_status`, `mou_start_date`, `mou_expiry_date`, `assigned_bdm_id`, `created_at`, `updated_at`.

For rows created by JobsNexgen, the CRM uses **mappers** (`src/lib/mappers.ts`) to fill defaults for missing fields (e.g. `mou_status` → `'drafted'`, counts → 0) so the UI still works.

**Supabase:** Ensure columns that JobsNexgen does *not* send have defaults or are nullable (e.g. `credit_period`, `pricing_model`, `commission_percentage`, `mou_status`).

### `job_requirements`

- **JobsNexgen** sends: `client_id`, `title`, `description`, `positions`, `status` (and Supabase generates `id`, `created_at`, `updated_at`).
- **CRM** expects: `id`, `client_id`, `title`, `description`, `status`, `positions`, plus `salary`, `location`, `experience`, `skills`, `assigned_recruiter_id`, `candidates_submitted`, `interviews_scheduled`, `offers`, `joinings`, `created_at`, `updated_at`.

Mappers default missing numeric fields to 0 and arrays to `[]` so Jobs from JobsNexgen display correctly.

---

## CRM env (e.g. Vercel)

In the CRM project (this folder), set:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Use the **same** Supabase project URL and **anon** key (not the service role). The CRM runs in the browser; the service role must stay on the server (JobsNexgen only).

---

## Hosting note

- The CRM folder is on this server only for development/reference.
- **Production:** Deploy the CRM (e.g. `npm run build` then deploy the `dist` output) to **Vercel** (or another host). Configure the same `VITE_SUPABASE_*` env vars there so the live CRM points at the same Supabase project as JobsNexgen.
