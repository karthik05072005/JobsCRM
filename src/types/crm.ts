export type UserRole = 'admin' | 'bdm';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
}

export type LeadStatus = 'new' | 'contacted' | 'meeting' | 'negotiation' | 'closed' | 'lost';

export interface Lead {
  id: string;
  company_name: string; // FIX: snake_case from DB
  industry?: string;
  location?: string;
  hr_contact_person: string; // FIX: snake_case from DB
  phone: string;
  email: string;
  status: LeadStatus;
  assigned_bdm_id?: string; // FIX: matching DB
  created_at: Date | string; // FIX: matching DB
  updated_at: Date | string; // FIX: matching DB
  notes?: string;
  service_type?: string;
  service_category?: 'digital' | 'physical' | string;
  created_from?: string;
  source?: string;
  budget?: number;
}

export type MOUStatus = 'drafted' | 'sent' | 'signed' | 'expired' | 'terminated';

export interface Client {
  id: string;
  companyName: string;
  industry: string;
  location: string;
  hrContactPerson: string;
  phone: string;
  email: string;
  creditPeriod: number;
  pricingModel: string;
  commissionPercentage: number;
  mouStatus: MOUStatus;
  mouStartDate?: Date;
  mouExpiryDate?: Date;
  mouDocumentUrl?: string;
  bdmId: string;
  leadId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type JobStatus = 'open' | 'on_hold' | 'closed';

export interface JobRequirement {
  id: string;
  clientId: string;
  title: string;
  description: string;
  status: JobStatus;
  positions: number;
  salary: string;
  location: string;
  experience: string;
  skills: string[];
  recruiterId?: string;
  candidatesSubmitted: number;
  interviewsScheduled: number;
  offers: number;
  joinings: number;
  createdAt: Date;
  updatedAt: Date;
}

export type InvoiceStatus = 'generated' | 'sent' | 'paid' | 'pending' | 'overdue';

export interface Invoice {
  id: string;
  clientId: string;
  amount: number;
  status: InvoiceStatus;
  dueDate: Date;
  paidDate?: Date;
  createdAt: Date;
}

export interface Deal {
  id: string;
  clientId: string;
  value: number;
  status: 'pipeline' | 'won' | 'lost';
  expectedCloseDate: Date;
  bdmId: string;
}

export interface FollowUp {
  id: string;
  clientId?: string;
  leadId?: string;
  bdmId: string;
  title: string;
  description?: string;
  dueDate: Date;
  completed: boolean;
  type: 'call' | 'email' | 'meeting' | 'other';
  notes?: string;
  createdAt: Date;
}

export interface Recruiter {
  id: string;
  name: string;
  email: string;
  phone: string;
  submissions: number;
  interviews: number;
  offers: number;
  joinings: number;
  activeJobs: number;
}

export interface DashboardMetrics {
  totalLeads: number;
  activeClients: number;
  mouSummary: {
    drafted: number;
    sent: number;
    signed: number;
    expired: number;
  };
  activeJobRequirements: number;
  recruitersAssigned: number;
  dealsInPipeline: number;
  pipelineValue: number;
  revenueThisMonth: number;
  outstandingPayments: number;
  followUpsDueToday: number;
  slaWarnings: number;
  performanceVsTarget: number;
  targetRevenue: number;
}

export interface Alert {
  id: string;
  type: 'mou_expiry' | 'payment_overdue' | 'sla_breach' | 'followup_missed';
  title: string;
  message: string;
  severity: 'warning' | 'danger' | 'info';
  createdAt: Date;
  read: boolean;
}
