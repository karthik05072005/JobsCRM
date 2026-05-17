import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/status-badge';
import { getLeads, createLead, updateLead, deleteLead, createClient, DatabaseLead } from '@/lib/supabase-client';
import { Lead, LeadStatus } from '@/types/crm';
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Phone,
  Mail,
  MapPin,
  Building2,
  ArrowUpDown,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { format } from 'date-fns';

const statusOrder: LeadStatus[] = ['new', 'contacted', 'meeting', 'negotiation', 'closed', 'lost'];

const Leads = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [showViewLeadModal, setShowViewLeadModal] = useState(false);
  const [showEditLeadModal, setShowEditLeadModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    company_name: '',
    hr_contact_person: '',
    phone: '',
    email: '',
    location: '',
    industry: '',
    service_type: '',
    service_category: 'digital'
  });

  useEffect(() => {
    loadLeads();
  }, []);

  const loadLeads = async () => {
    try {
      setLoading(true);
      const data = await getLeads();
      setLeads(data);
    } catch (error) {
      console.error('Error loading leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.company_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.hr_contact_person?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Group leads by status for Kanban view
  const leadsByStatus = statusOrder.reduce((acc, status) => {
    acc[status] = filteredLeads.filter(lead => lead.status === status);
    return acc;
  }, {} as Record<LeadStatus, Lead[]>);

  return (
    <DashboardLayout
      title="Lead Management"
      subtitle="Track and manage your sales pipeline"
    >
      <div className="space-y-6">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-1 gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search leads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {statusOrder.map(status => (
                  <SelectItem key={status} value={status} className="capitalize">
                    {status.replace('_', ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            className="bg-primary hover:bg-primary/90"
            onClick={() => setShowAddLeadModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Lead
          </Button>
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 overflow-x-auto pb-4">
          {statusOrder.map(status => (
            <div key={status} className="min-w-[280px]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <StatusBadge status={status} type="lead" />
                  <span className="text-sm text-muted-foreground">
                    ({leadsByStatus[status].length})
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {leadsByStatus[status].map(lead => (
                  <div
                    key={lead.id}
                    className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer flex flex-col min-h-[220px]"
                    onClick={() => {
                      setSelectedLead(lead);
                      setShowViewLeadModal(true);
                    }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2 overflow-hidden mr-2">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <Building2 className="w-5 h-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-0.5">
                            <h4 className="font-medium text-sm text-foreground truncate max-w-[140px]" title={lead.company_name}>
                              {lead.company_name}
                            </h4>
                            {lead.service_type && (
                              <span className="text-[10px] font-semibold tracking-wide bg-blue-100/80 text-blue-700 px-1.5 py-0.5 rounded uppercase whitespace-nowrap">
                                {lead.service_type}
                              </span>
                            )}
                            {lead.service_category && (
                              <span className={`text-[10px] font-semibold tracking-wide px-1.5 py-0.5 rounded uppercase whitespace-nowrap ${lead.service_category.toLowerCase() === 'digital' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                {lead.service_category}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate" title={lead.industry}>{lead.industry || 'No Industry specified'}</p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 -mr-2" onClick={(e) => e.stopPropagation()}>
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedLead(lead); setShowViewLeadModal(true); }}>
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => {
                            e.stopPropagation();
                            setSelectedLead(lead);
                            setFormData({
                              company_name: lead.company_name || '',
                              hr_contact_person: lead.hr_contact_person || '',
                              phone: lead.phone || '',
                              email: lead.email || '',
                              location: lead.location || '',
                              industry: lead.industry || '',
                              service_type: lead.service_type || '',
                              service_category: lead.service_category || 'digital'
                            });
                            setShowEditLeadModal(true);
                          }}>Edit Lead</DropdownMenuItem>
                          <DropdownMenuItem onClick={async (e) => {
                            e.stopPropagation();
                            try {
                              // 1. Create client record
                              await createClient({
                                company_name: lead.company_name,
                                hr_contact_person: lead.hr_contact_person,
                                phone: lead.phone,
                                email: lead.email,
                                location: lead.location,
                                industry: lead.industry,
                                pricing_model: 'per_hire',
                                commission_percentage: 8.33,
                                credit_period: 30,
                                mou_status: 'drafted',
                                assigned_bdm_id: null
                              });
                              // 2. Mark lead as closed
                              await updateLead(lead.id, { status: 'closed' });
                              await loadLeads();
                              alert('Successfully converted to Client!');
                            } catch (error) {
                              console.error('Error converting to client:', error);
                              alert('Error converting to client.');
                            }
                          }}>Convert to Client</DropdownMenuItem>
                          <DropdownMenuItem className="text-danger" onClick={async (e) => {
                            e.stopPropagation();
                            try {
                              await updateLead(lead.id, { status: 'lost' });
                              await loadLeads();
                            } catch (error) {
                              console.error('Error marking as lost:', error);
                            }
                          }}>Mark as Lost</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="space-y-2 text-xs text-muted-foreground flex-1 mt-2">
                      {lead.location && (
                        <div className="flex items-center gap-2 truncate" title={lead.location}>
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{lead.location}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 truncate" title={lead.hr_contact_person || lead.phone || 'No Contact'}>
                        <Phone className="w-3 h-3 shrink-0" />
                        <span className="truncate">{lead.hr_contact_person || lead.phone || 'No Contact'}</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-border flex items-center justify-between mt-auto">
                      <span className="text-xs text-muted-foreground">
                        {lead.created_at ? format(new Date(lead.created_at), 'MMM d, yyyy') : 'Recently'}
                      </span>
                      <div className="flex gap-1 shrink-0">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); if (lead.phone) window.location.href = `tel:${lead.phone}`; }}>
                          <Phone className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); if (lead.email) window.location.href = `mailto:${lead.email}`; }}>
                          <Mail className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}

                {leadsByStatus[status].length === 0 && (
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                    <p className="text-sm text-muted-foreground">No leads</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Add Lead Modal */}
        {showAddLeadModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">Add New Lead</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Company Name</label>
                  <Input
                    placeholder="Enter company name"
                    value={formData.company_name}
                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">HR Contact Person</label>
                  <Input
                    placeholder="Enter contact person name"
                    value={formData.hr_contact_person}
                    onChange={(e) => setFormData({ ...formData, hr_contact_person: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <Input
                      placeholder="Enter phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <Input
                      placeholder="Enter email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Location</label>
                    <Input
                      placeholder="Enter location"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Industry</label>
                    <Input
                      placeholder="Enter industry"
                      value={formData.industry}
                      onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Service Category</label>
                  <Select value={formData.service_category} onValueChange={(val) => setFormData({ ...formData, service_category: val })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="digital">Digital (SEO, Web, etc)</SelectItem>
                      <SelectItem value="physical">Physical (Lift, Install, etc)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Service Type</label>
                  <Input
                    placeholder="E.g., SEO, Lift Installation"
                    value={formData.service_type}
                    onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                  />
                </div>
                <div className="flex space-x-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowAddLeadModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    disabled={!formData.company_name || !formData.hr_contact_person}
                    onClick={async () => {
                      try {
                        const newLead = {
                          company_name: formData.company_name,
                          industry: formData.industry,
                          location: formData.location,
                          hr_contact_person: formData.hr_contact_person,
                          phone: formData.phone,
                          email: formData.email,
                          status: 'new' as const,
                          assigned_bdm_id: null,
                          source: 'CRM Add Form',
                          notes: 'Manually added in CRM',
                          service_type: formData.service_type,
                          service_category: formData.service_category
                        };

                        await createLead(newLead);
                        await loadLeads();
                        setShowAddLeadModal(false);
                        setFormData({
                          company_name: '',
                          hr_contact_person: '',
                          phone: '',
                          email: '',
                          location: '',
                          industry: '',
                          service_type: '',
                          service_category: 'digital'
                        });
                      } catch (error) {
                        console.error('Error creating lead:', error);
                        alert("Error inserting lead. Check RLS or check console.");
                      }
                    }}
                    className="flex-1"
                  >
                    Add Lead
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View Lead Modal */}
        {showViewLeadModal && selectedLead && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto relative shadow-lg">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200"
                onClick={() => {
                  setShowViewLeadModal(false);
                  setSelectedLead(null);
                }}
              >
                <span className="text-lg leading-none">×</span>
              </Button>

              <div className="flex items-center gap-4 mb-6 pr-8">
                <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Building2 className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold leading-tight">{selectedLead.company_name}</h3>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <StatusBadge status={selectedLead.status} type="lead" />
                    {selectedLead.service_category && (
                      <span className={`text-[10px] font-semibold tracking-wide px-2 py-0.5 rounded uppercase ${selectedLead.service_category.toLowerCase() === 'digital' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {selectedLead.service_category}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-y-5 gap-x-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <div>
                    <span className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Contact Person</span>
                    <div className="text-sm font-medium">{selectedLead.hr_contact_person || '-'}</div>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Industry</span>
                    <div className="text-sm font-medium">{selectedLead.industry || '-'}</div>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Phone</span>
                    <div className="text-sm font-medium flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                      {selectedLead.phone || '-'}
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Email</span>
                    <div className="text-sm font-medium flex items-center gap-2 truncate" title={selectedLead.email}>
                      <Mail className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <span className="truncate">{selectedLead.email || '-'}</span>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <span className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Location</span>
                    <div className="text-sm font-medium flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      {selectedLead.location || '-'}
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-5">
                  <h4 className="text-sm font-semibold mb-4 uppercase tracking-wider text-slate-800">Service Requirements</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="block text-xs text-muted-foreground mb-1">Service Type</span>
                      <div className="text-sm font-medium">{selectedLead.service_type || '-'}</div>
                    </div>
                    <div>
                      <span className="block text-xs text-muted-foreground mb-1">Source</span>
                      <div className="text-sm font-medium">{selectedLead.source || '-'}</div>
                    </div>
                    {selectedLead.budget && (
                      <div className="col-span-2">
                        <span className="block text-xs text-muted-foreground mb-1">Budget</span>
                        <div className="text-sm font-medium">${selectedLead.budget.toLocaleString()}</div>
                      </div>
                    )}
                  </div>
                </div>

                {selectedLead.notes && (
                  <div className="border-t border-border pt-5">
                    <h4 className="text-sm font-semibold mb-3 uppercase tracking-wider text-slate-800">Notes</h4>
                    <div className="bg-yellow-50 text-yellow-900 p-3 text-sm rounded-md whitespace-pre-wrap border border-yellow-100">
                      {selectedLead.notes}
                    </div>
                  </div>
                )}

                <div className="border-t border-border pt-4 text-xs text-muted-foreground text-center">
                  Created {selectedLead.created_at ? format(new Date(selectedLead.created_at), 'PPP') : 'Recently'}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center gap-3 pt-6 mt-2 border-t border-border">
                <Button variant="outline" className="flex-1" onClick={() => {
                  setShowViewLeadModal(false);
                  setFormData({
                    company_name: selectedLead.company_name || '',
                    hr_contact_person: selectedLead.hr_contact_person || '',
                    phone: selectedLead.phone || '',
                    email: selectedLead.email || '',
                    location: selectedLead.location || '',
                    industry: selectedLead.industry || '',
                    service_type: selectedLead.service_type || '',
                    service_category: selectedLead.service_category || 'digital'
                  });
                  setShowEditLeadModal(true);
                }}>
                  Edit Lead
                </Button>
                <Button className="flex-1 bg-primary hover:bg-primary/90" onClick={async () => {
                  try {
                    await createClient({
                      company_name: selectedLead.company_name,
                      hr_contact_person: selectedLead.hr_contact_person,
                      phone: selectedLead.phone,
                      email: selectedLead.email,
                      location: selectedLead.location,
                      industry: selectedLead.industry,
                      pricing_model: 'per_hire',
                      commission_percentage: 8.33,
                      credit_period: 30,
                      mou_status: 'drafted',
                      assigned_bdm_id: null
                    });
                    await updateLead(selectedLead.id, { status: 'closed' });
                    await loadLeads();
                    setShowViewLeadModal(false);
                    setSelectedLead(null);
                    alert('Successfully converted to Client!');
                  } catch (error) {
                    console.error('Error converting to client:', error);
                    alert('Error converting to client.');
                  }
                }}>
                  Convert to Client
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Lead Modal */}
        {showEditLeadModal && selectedLead && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">Edit Lead</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Company Name</label>
                  <Input
                    placeholder="Enter company name"
                    value={formData.company_name}
                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">HR Contact Person</label>
                  <Input
                    placeholder="Enter contact person name"
                    value={formData.hr_contact_person}
                    onChange={(e) => setFormData({ ...formData, hr_contact_person: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <Input
                      placeholder="Enter phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <Input
                      placeholder="Enter email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-[1rem]">
                  <div>
                    <label className="block text-sm font-medium mb-1">Location</label>
                    <Input
                      placeholder="Enter location"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Industry</label>
                    <Input
                      placeholder="Enter industry"
                      value={formData.industry}
                      onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Service Category</label>
                  <Select value={formData.service_category} onValueChange={(val) => setFormData({ ...formData, service_category: val })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="digital">Digital (SEO, Web, etc)</SelectItem>
                      <SelectItem value="physical">Physical (Lift, Install, etc)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Service Type</label>
                  <Input
                    placeholder="E.g., SEO, Lift Installation"
                    value={formData.service_type}
                    onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                  />
                </div>
                <div className="flex space-x-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowEditLeadModal(false);
                      setSelectedLead(null);
                      setFormData({
                        company_name: '',
                        hr_contact_person: '',
                        phone: '',
                        email: '',
                        location: '',
                        industry: '',
                        service_type: '',
                        service_category: 'digital'
                      });
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    disabled={!formData.company_name || !formData.hr_contact_person}
                    onClick={async () => {
                      try {
                        const leadUpdate = {
                          company_name: formData.company_name,
                          industry: formData.industry,
                          location: formData.location,
                          hr_contact_person: formData.hr_contact_person,
                          phone: formData.phone,
                          email: formData.email,
                          service_type: formData.service_type,
                          service_category: formData.service_category
                        };

                        await updateLead(selectedLead.id, leadUpdate);
                        await loadLeads();
                        setShowEditLeadModal(false);
                        setSelectedLead(null);
                        setFormData({
                          company_name: '',
                          hr_contact_person: '',
                          phone: '',
                          email: '',
                          location: '',
                          industry: '',
                          service_type: '',
                          service_category: 'digital'
                        });
                      } catch (error) {
                        console.error('Error updating lead:', error);
                        alert("Error updating lead.");
                      }
                    }}
                    className="flex-1"
                  >
                    Update Lead
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Leads;
