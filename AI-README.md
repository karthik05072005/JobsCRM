# AI Agent Instructions for JobNexGen CRM

This file serves as a guide for any AI agent interacting with this repository. It outlines the technology stack, project structure, architectural decisions, and current state of the application to ensure consistency and prevent regressions during future modifications.

## Technology Stack
- **Frontend Framework**: React 18 with Vite and TypeScript
- **Styling**: Tailwind CSS, `lucide-react` for icons
- **UI Components**: `shadcn/ui` (Radix UI primitives tailored with Tailwind, such as buttons, inputs, modals via Dialog, DropdownMenus, and Selects)
- **Backend/Database**: Supabase (PostgreSQL)
- **Routing**: `react-router-dom`

## Project Structure & Conventions
- **`src/pages/`**: Contains the main route components (e.g., `Dashboard.tsx`, `Leads.tsx`, `Clients.tsx`, `Jobs.tsx`, `Reports.tsx`). Most pages utilize a `DashboardLayout` wrapper.
- **`src/components/ui/`**: Contains reusable `shadcn/ui` components.
- **`src/lib/supabase.ts`**: Initializes the Supabase client.
  - **CRITICAL SECURITY NOTE**: Row Level Security (RLS) on Supabase currently blocks standard insertions/updates via the Anon Key. During setup/development, the Supabase client has been configured to use the `SUPABASE_SERVICE_ROLE_KEY` (via `VITE_SUPABASE_SERVICE_ROLE_KEY`) to bypass RLS policies. Do not remove this unless RLS policies are explicitly fixed on the Supabase dashboard.
- **`src/lib/supabase-client.ts`**: Contains all CRUD wrapper functions (e.g., `getLeads`, `createClient`, `updateJob`) used throughout the application to interact with Supabase tables. ALWAYS add new API calls here rather than calling `supabase.from()` directly inside components.
- **`src/lib/mappers.ts`**: Contains mapping functions (e.g., `dbClientToClient`, `dbJobToJobRequirement`) to convert Supabase snake_case responses into the frontend's camelCase interfaces.
- **`src/types/crm.ts`**: Defines the frontend TypeScript interfaces.

## Architectural Patterns
- **Modals for CRUD**: Creating and editing records (Leads, Clients, Jobs) is handled via inline modals within the respective page components, managed by local `useState` hooks (e.g., `showAddLeadModal`, `formData`).
- **State Management**: The application fetches data via `useEffect` on mount and stores lists in local state (`useState`). Re-fetches occur after a successful mutation (e.g., `await loadClients()`).
- **Dropdown Actions**: Row-level actions in tables are primarily handled via `DropdownMenu` components in the last column.

## Current State of Pages (As of March 2026)
- **Leads**: Full CRUD implemented. Includes a "Convert to Client" action which copies the Lead data to the `clients` table, closes the lead, and refreshes the lists.
- **Clients**: Full CRUD implemented. Adding and Editing functional. Note that `pricing_model` requires specific string coercions (`'per_hire' | 'retainer' | 'percentage'`).
- **Jobs (Open Positions)**: Full CRUD implemented. The Add Job form dynamically fetches the list of Clients from Supabase to populate the `client_id` dropdown.
- **Reports**: **Currently Static**. The `Reports.tsx` page is a shell UI. None of the reports fetch real data, and download actions trigger `alert()` dialogs. This is a primary target for future implementation.
- **System / Configuration**: Unused mock pages like "Recruiters" and "Alerts/Follow-ups" have had their references removed from the main navigation in earlier refactoring to keep the app clean.

## Database Schema Highlights
- `clients`: Primary central entity holding company information.
- `leads`: Pre-sales pipeline. Can be converted to `clients`.
- `job_requirements`: Open positions linked to a specific `client_id` (foreign key).
- Consult the `supabase-live-schema.md` or use the `extract-schema.js` script to view the exact column arrays and types if you need to build new queries.

## Guidelines for Future AI Agents
1. **Never use Mock Data**: Do not hardcode data arrays. Always interact with Supabase via `src/lib/supabase-client.ts`.
2. **Type Safety**: Maintain strict TypeScript interfaces in `src/types/crm.ts` and `src/lib/supabase-client.ts`.
3. **Environment Variables**: When testing locally, ensure the `.env` file contains both `VITE_SUPABASE_URL` and `VITE_SUPABASE_SERVICE_ROLE_KEY` to prevent RLS failures.
4. **Imports**: Prefer absolute imports via the `@/` alias (e.g., `import { Button } from '@/components/ui/button'`).
