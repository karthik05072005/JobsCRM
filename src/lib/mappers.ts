/**
 * Map Supabase (snake_case) rows to CRM UI types (camelCase).
 * Handles both full CRM rows and minimal rows synced from JobsNexgen (Laravel).
 */
import type { DatabaseClient, DatabaseJob } from './supabase-client';
import type { Client, JobRequirement } from '@/types/crm';

export function dbClientToClient(db: DatabaseClient | Record<string, unknown>): Client {
  const d = db as Record<string, unknown>;
  return {
    id: String(d.id ?? ''),
    companyName: String(d.company_name ?? ''),
    industry: String(d.industry ?? ''),
    location: String(d.location ?? ''),
    hrContactPerson: String(d.hr_contact_person ?? ''),
    phone: String(d.phone ?? ''),
    email: String(d.email ?? ''),
    creditPeriod: Number(d.credit_period ?? 0),
    pricingModel: String(d.pricing_model ?? 'per_hire'),
    commissionPercentage: Number(d.commission_percentage ?? 0),
    mouStatus: (d.mou_status as Client['mouStatus']) ?? 'drafted',
    mouStartDate: d.mou_start_date ? new Date(d.mou_start_date as string) : undefined,
    mouExpiryDate: d.mou_expiry_date ? new Date(d.mou_expiry_date as string) : undefined,
    bdmId: String(d.assigned_bdm_id ?? ''),
    createdAt: new Date((d.created_at as string) ?? Date.now()),
    updatedAt: new Date((d.updated_at as string) ?? Date.now()),
  };
}

export function dbJobToJobRequirement(db: DatabaseJob | Record<string, unknown>): JobRequirement {
  const d = db as Record<string, unknown>;
  return {
    id: String(d.id ?? ''),
    clientId: String(d.client_id ?? ''),
    title: String(d.title ?? ''),
    description: String(d.description ?? ''),
    status: (d.status as JobRequirement['status']) ?? 'open',
    positions: Number(d.positions ?? 0),
    salary: String(d.salary ?? ''),
    location: String(d.location ?? ''),
    experience: String(d.experience ?? ''),
    skills: Array.isArray(d.skills) ? d.skills as string[] : [],
    recruiterId: d.assigned_recruiter_id != null ? String(d.assigned_recruiter_id) : undefined,
    candidatesSubmitted: Number(d.candidates_submitted ?? 0),
    interviewsScheduled: Number(d.interviews_scheduled ?? 0),
    offers: Number(d.offers ?? 0),
    joinings: Number(d.joinings ?? 0),
    createdAt: new Date((d.created_at as string) ?? Date.now()),
    updatedAt: new Date((d.updated_at as string) ?? Date.now()),
  };
}
