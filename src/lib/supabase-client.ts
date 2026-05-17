import { supabase } from './supabase';

// Types for database tables
export interface DatabaseUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'bdm' | 'recruiter' | 'hr';
  status: 'active' | 'inactive';
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface DatabaseClient {
  id: string;
  company_name: string;
  industry?: string;
  location?: string;
  hr_contact_person?: string;
  phone?: string;
  email?: string;
  credit_period: number;
  pricing_model: 'per_hire' | 'retainer' | 'percentage';
  commission_percentage: number;
  mou_status: 'drafted' | 'sent' | 'signed' | 'expired' | 'terminated';
  mou_start_date?: string;
  mou_expiry_date?: string;
  assigned_bdm_id?: string;
  created_at: string;
  updated_at: string;
}

export interface DatabaseLead {
  id: string;
  company_name: string;
  industry?: string;
  location?: string;
  hr_contact_person?: string;
  phone?: string;
  email?: string;
  status: 'new' | 'contacted' | 'meeting' | 'negotiation' | 'closed' | 'lost';
  assigned_bdm_id?: string;
  source?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  service_type?: string;
  service_category?: string;
  created_from?: string;
}

export interface DatabaseJob {
  id: string;
  client_id: string;
  title: string;
  description?: string;
  status: 'open' | 'on_hold' | 'closed';
  positions: number;
  salary?: string;
  location?: string;
  experience?: string;
  skills?: string[];
  assigned_recruiter_id?: string;
  candidates_submitted: number;
  interviews_scheduled: number;
  offers: number;
  joinings: number;
  created_at: string;
  updated_at: string;
}

export interface DatabaseFollowUp {
  id: string;
  title: string;
  description?: string;
  type: 'call' | 'email' | 'meeting' | 'other';
  due_date: string;
  completed: boolean;
  assigned_bdm_id?: string;
  client_id?: string;
  lead_id?: string;
  job_id?: string;
  created_at: string;
  updated_at: string;
}

export interface DatabaseInvoice {
  id: string;
  invoice_number: string;
  client_id: string;
  amount: number;
  status: 'pending' | 'sent' | 'paid' | 'overdue';
  due_date: string;
  paid_date?: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface DatabaseAlert {
  id: string;
  type: 'mou_expiry' | 'payment_overdue' | 'sla_breach' | 'followup_missed' | 'system';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'danger';
  read: boolean;
  related_entity_id?: string;
  related_entity_type?: string;
  created_at: string;
}

// USER FUNCTIONS
export const createUser = async (userData: Omit<DatabaseUser, 'id' | 'created_at' | 'updated_at'>) => {
  const { data, error } = await supabase
    .from('users')
    .insert([userData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getUsers = async () => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
};

export const updateUser = async (id: string, userData: Partial<DatabaseUser>) => {
  const { data, error } = await supabase
    .from('users')
    .update(userData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const deleteUser = async (id: string) => {
  const { error } = await supabase
    .from('users')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
  return true;
};

// CLIENT FUNCTIONS
export const createClient = async (clientData: Omit<DatabaseClient, 'id' | 'created_at' | 'updated_at'>) => {
  const { data, error } = await supabase
    .from('clients')
    .insert([clientData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getClients = async () => {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
};

export const updateClient = async (id: string, clientData: Partial<DatabaseClient>) => {
  const { data, error } = await supabase
    .from('clients')
    .update(clientData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const deleteClient = async (id: string) => {
  const { error } = await supabase
    .from('clients')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
  return true;
};

// LEAD FUNCTIONS
export const createLead = async (leadData: Omit<DatabaseLead, 'id' | 'created_at' | 'updated_at'>) => {
  const { data, error } = await supabase
    .from('leads')
    .insert([leadData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getLeads = async () => {
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
};

export const updateLead = async (id: string, leadData: Partial<DatabaseLead>) => {
  const { data, error } = await supabase
    .from('leads')
    .update(leadData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const deleteLead = async (id: string) => {
  const { error } = await supabase
    .from('leads')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
  return true;
};

// JOB FUNCTIONS
export const createJob = async (jobData: Omit<DatabaseJob, 'id' | 'created_at' | 'updated_at'>) => {
  const { data, error } = await supabase
    .from('job_requirements')
    .insert([jobData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getJobs = async () => {
  const { data, error } = await supabase
    .from('job_requirements')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
};

export const updateJob = async (id: string, jobData: Partial<DatabaseJob>) => {
  const { data, error } = await supabase
    .from('job_requirements')
    .update(jobData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const deleteJob = async (id: string) => {
  const { error } = await supabase
    .from('job_requirements')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
  return true;
};

// FOLLOW-UP FUNCTIONS
export const createFollowUp = async (followUpData: Omit<DatabaseFollowUp, 'id' | 'created_at' | 'updated_at'>) => {
  const { data, error } = await supabase
    .from('follow_ups')
    .insert([followUpData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getFollowUps = async () => {
  const { data, error } = await supabase
    .from('follow_ups')
    .select('*')
    .order('due_date', { ascending: true })
    .limit(50);
  
  if (error) throw error;
  return data;
};

export const updateFollowUp = async (id: string, followUpData: Partial<DatabaseFollowUp>) => {
  const { data, error } = await supabase
    .from('follow_ups')
    .update(followUpData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const deleteFollowUp = async (id: string) => {
  const { error } = await supabase
    .from('follow_ups')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
  return true;
};

// INVOICE FUNCTIONS
export const createInvoice = async (invoiceData: Omit<DatabaseInvoice, 'id' | 'created_at' | 'updated_at'>) => {
  const { data, error } = await supabase
    .from('invoices')
    .insert([invoiceData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getInvoices = async () => {
  const { data, error } = await supabase
    .from('invoices')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
};

export const updateInvoice = async (id: string, invoiceData: Partial<DatabaseInvoice>) => {
  const { data, error } = await supabase
    .from('invoices')
    .update(invoiceData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

// ALERT FUNCTIONS
export const getAlerts = async () => {
  const { data, error } = await supabase
    .from('alerts')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
};

export const markAlertAsRead = async (id: string) => {
  const { data, error } = await supabase
    .from('alerts')
    .update({ read: true })
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const markAllAlertsAsRead = async () => {
  const { error } = await supabase
    .from('alerts')
    .update({ read: true })
    .eq('read', false);
  
  if (error) throw error;
  return true;
};

// SYSTEM CONFIG FUNCTIONS
export const getSystemConfig = async () => {
  const { data, error } = await supabase
    .from('system_config')
    .select('*')
    .order('category', { ascending: true });
  
  if (error) throw error;
  return data;
};

export const updateSystemConfig = async (key: string, value: string) => {
  const { data, error } = await supabase
    .from('system_config')
    .update({ value })
    .eq('key', key)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

// COMMISSION RULES FUNCTIONS
export const getCommissionRules = async () => {
  const { data, error } = await supabase
    .from('commission_rules')
    .select('*')
    .order('min_revenue', { ascending: true });
  
  if (error) throw error;
  return data;
};

export const updateCommissionRule = async (id: string, ruleData: Partial<any>) => {
  const { data, error } = await supabase
    .from('commission_rules')
    .update(ruleData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

// AUDIT LOGS FUNCTIONS
export const createAuditLog = async (logData: any) => {
  const { data, error } = await supabase
    .from('audit_logs')
    .insert([logData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getAuditLogs = async () => {
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  
  if (error) throw error;
  return data;
};

// UTILITY FUNCTIONS
export const generateInvoiceNumber = async () => {
  const year = new Date().getFullYear();
  const { data, error } = await supabase
    .from('invoices')
    .select('invoice_number')
    .like('invoice_number', `INV-${year}%`)
    .order('invoice_number', { ascending: false })
    .limit(1)
    .single();
  
  let nextNumber = 1;
  if (data && data.invoice_number) {
    const lastNumber = parseInt(data.invoice_number.split('-')[2]) || 0;
    nextNumber = lastNumber + 1;
  }
  
  return `INV-${year}-${nextNumber.toString().padStart(4, '0')}`;
};

// REAL-TIME SUBSCRIPTIONS
export const subscribeToTable = (tableName: string, callback: (payload: any) => void) => {
  return supabase
    .channel(`public:${tableName}`)
    .on('postgres_changes', 
      { event: '*', schema: 'public', table: tableName }, 
      callback
    )
    .subscribe();
};
