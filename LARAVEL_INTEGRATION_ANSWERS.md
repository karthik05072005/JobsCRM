# Answers for Laravel developer (from Karthik – CRM)

Use this to reply to your friend with the details they need.

---

## 1) CRM API URL

**Option A – Supabase direct (current setup)**  
The CRM uses **Supabase** as the backend. There is no separate CRM API server.

- **Base URL:** `https://YOUR_PROJECT_REF.supabase.co`  
  (Replace `YOUR_PROJECT_REF` with your actual Supabase project ref, e.g. `fvtzpqfeetkgxosevpud`.)
- **Jobs endpoint:**  
  `POST https://YOUR_PROJECT_REF.supabase.co/rest/v1/job_requirements`  
  (Table name is **job_requirements**, not `jobs`.)

**Option B – If you add your own API later**  
If you deploy a small API (e.g. Vercel/Node or Supabase Edge Functions), send that base URL instead, e.g.:  
`https://your-crm-api.vercel.app/api/jobs`

---

## 2) Authentication method

For **Supabase REST API** (Option A):

- **Header 1:** `apikey: YOUR_SUPABASE_ANON_KEY`  
  (From Supabase Dashboard → Project Settings → API → anon public key.)
- **Header 2:** `Authorization: Bearer YOUR_SUPABASE_ANON_KEY`  
  (Same anon key for client-side; for server-side Laravel you can use **service_role** key if you need to bypass RLS – keep it secret and use only on the server.)

For **custom API** (Option B):  
Use whatever you define (e.g. `Authorization: Bearer YOUR_SECRET_TOKEN`).

---

## 3) Exact data format (job posting)

Table in Supabase: **job_requirements**.

**Required:**

- `client_id` (UUID) – must be an existing client ID in the `clients` table.  
  If Laravel doesn’t have a client yet, you either: create a client first and use its `id`, or add a “default client” in CRM and share that UUID.
- `title` (string, required)
- `positions` (integer, default 1)

**Optional but useful:**

- `description` (text)
- `status` – one of: `open`, `on_hold`, `closed` (default `open`)
- `salary` (string, e.g. `"10-15 LPA"`)
- `location` (string)
- `experience` (string, e.g. `"2-5 years"`)
- `skills` (array of text, e.g. `["PHP", "Laravel"]`)
- `assigned_recruiter_id` (UUID, optional – can be null)

**Example JSON body for POST:**

```json
{
  "client_id": "existing-client-uuid-here",
  "title": "Senior Laravel Developer",
  "description": "Job description text",
  "status": "open",
  "positions": 2,
  "salary": "12-18 LPA",
  "location": "Bangalore",
  "experience": "3-5 years",
  "skills": ["PHP", "Laravel", "MySQL"]
}
```

Field names must match exactly (snake_case). If your CRM DB differs, adjust the list and tell the Laravel dev.

---

## 4) Supabase table name

- **Job postings:** `job_requirements`  
  (Not `jobs` or `job_posts` in the current schema.)

For “service form” (e.g. contact / service request), confirm the table name you use (e.g. `leads`, `clients`, or a custom `service_requests`). Tell the Laravel dev that exact name and the required/optional fields.

---

## 5) Response to expect

**Supabase REST (POST insert):**

- **Success (201):**  
  Response body is the created row (same shape as the payload plus `id`, `created_at`, etc.).  
  You can treat as success when `status === 201` and optionally check that the body contains an `id`.
- **Error (4xx/5xx):**  
  JSON with an `error` or `message` field (and possibly `code`).  
  Example: `{ "message": "duplicate key", "code": "23505" }` or `{ "error": "Invalid API key" }`.

**Simple convention you can ask Laravel to follow:**

- On success: respond with `{ "success": true, "id": "<created-job-id>" }` if you add a small middleware/API, or Laravel can treat **HTTP 201** + presence of `id` in the Supabase response as success.
- On error: respond with `{ "success": false, "message": "..." }` or Laravel can map Supabase error JSON to that shape.

---

## Summary to copy-paste to your friend

You can send something like this (fill the placeholders):

---

Hi,

Here are the details for Laravel ↔ CRM integration:

1. **CRM API URL**  
   We use Supabase. Base URL: `https://[MY_PROJECT_REF].supabase.co`  
   Job postings: `POST .../rest/v1/job_requirements`  
   (If we switch to a custom API later, I’ll send the new base URL.)

2. **Authentication**  
   - Header: `apikey: [SUPABASE_ANON_KEY]`  
   - Header: `Authorization: Bearer [SUPABASE_ANON_KEY]`  
   (For server-side only we may use the service_role key; I’ll share that separately if needed.)

3. **Job posting – fields to send**  
   Required: `client_id` (UUID), `title` (string), `positions` (integer).  
   Optional: `description`, `status` (`open`/`on_hold`/`closed`), `salary`, `location`, `experience`, `skills` (array of strings).  
   Exact example is in the project file I shared.

4. **Supabase table name**  
   Jobs: **job_requirements**.  
   Service/other form: **[TABLE_NAME]** (I’ll confirm once we have it.)

5. **Response**  
   Success: HTTP 201 and response body contains the created row (with `id`).  
   Error: 4xx/5xx with JSON body containing `message` or `error`.  
   You can treat 201 + `id` as success and anything else as failure.

If anything is unclear, we can sync on a short call.

---

*Fill in [MY_PROJECT_REF], [SUPABASE_ANON_KEY], and [TABLE_NAME] before sending.*
