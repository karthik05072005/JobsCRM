import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/status-badge';
import { getClients, createClient, updateClient } from '@/lib/supabase-client';
import { dbClientToClient } from '@/lib/mappers';
import { Client } from '@/types/crm';
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Phone,
  Mail,
  MapPin,
  Building2,
  Calendar,
  Percent,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const Clients = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [mouFilter, setMouFilter] = useState<string>('all');
  const [clients, setClients] = useState<Client[]>([]);

  // Modal states
  const [showAddClientModal, setShowAddClientModal] = useState(false);
  const [showEditClientModal, setShowEditClientModal] = useState(false);
  const [showViewClientModal, setShowViewClientModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const [loading, setLoading] = useState(true);

  // Form states
  const [formData, setFormData] = useState({
    companyName: '',
    hrContactPerson: '',
    phone: '',
    email: '',
    location: '',
    industry: '',
    pricingModel: 'per_hire',
    commissionPercentage: 8.33,
    creditPeriod: 30
  });

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      setLoading(true);
      const data = await getClients();
      setClients((data ?? []).map(dbClientToClient));
    } catch (error) {
      console.error('Error loading clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.hrContactPerson.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMou = mouFilter === 'all' || client.mouStatus === mouFilter;
    return matchesSearch && matchesMou;
  });

  return (
    <DashboardLayout
      title="Client Management"
      subtitle="Manage your active client relationships"
    >
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Clients', value: clients.length, color: 'text-foreground' },
            { label: 'Active MOUs', value: clients.filter(c => c.mouStatus === 'signed').length, color: 'text-success' },
            { label: 'Pending MOUs', value: clients.filter(c => ['drafted', 'sent'].includes(c.mouStatus)).length, color: 'text-warning' },
            { label: 'Expired MOUs', value: clients.filter(c => c.mouStatus === 'expired').length, color: 'text-danger' },
          ].map((stat, i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-4">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-1 gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search clients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={mouFilter} onValueChange={setMouFilter}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="MOU Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="drafted">Drafted</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="signed">Signed</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="terminated">Terminated</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            className="bg-primary hover:bg-primary/90"
            onClick={() => setShowAddClientModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Client
          </Button>
        </div>

        {/* Clients Table */}
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="font-semibold">Company</TableHead>
                <TableHead className="font-semibold">Contact</TableHead>
                <TableHead className="font-semibold">MOU Status</TableHead>
                <TableHead className="font-semibold">Pricing</TableHead>
                <TableHead className="font-semibold">Credit Period</TableHead>
                <TableHead className="font-semibold">MOU Expiry</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.map((client) => (
                <TableRow
                  key={client.id}
                  className="hover:bg-muted/20 cursor-pointer"
                  onClick={() => {
                    setSelectedClient(client);
                    setShowViewClientModal(true);
                  }}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{client.companyName}</p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          {client.location}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{client.hrContactPerson}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Mail className="w-3 h-3" />
                        {client.email}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={client.mouStatus} type="mou" />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Percent className="w-3 h-3 text-muted-foreground" />
                      <span className="text-sm">{client.commissionPercentage}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{client.pricingModel}</p>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{client.creditPeriod} days</span>
                  </TableCell>
                  <TableCell>
                    {client.mouExpiryDate ? (
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-muted-foreground" />
                        <span className="text-sm">{format(client.mouExpiryDate, 'MMM d, yyyy')}</span>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()}>
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedClient(client); setShowViewClientModal(true); }}>
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => {
                          e.stopPropagation();
                          setSelectedClient(client);
                          setFormData({
                            companyName: client.companyName,
                            hrContactPerson: client.hrContactPerson,
                            phone: client.phone,
                            email: client.email,
                            location: client.location,
                            industry: client.industry,
                            pricingModel: client.pricingModel,
                            commissionPercentage: client.commissionPercentage,
                            creditPeriod: client.creditPeriod
                          });
                          setShowEditClientModal(true);
                        }}>
                          Edit Client
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate('/mou'); }}>
                          View MOU
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate('/jobs'); }}>
                          View Jobs
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Add Client Modal */}
        {showAddClientModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">Add New Client</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Company Name</label>
                  <Input
                    placeholder="Enter company name"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">HR Contact Person</label>
                  <Input
                    placeholder="Enter contact person name"
                    value={formData.hrContactPerson}
                    onChange={(e) => setFormData({ ...formData, hrContactPerson: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <Input
                      placeholder="Enter phone number"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <Input
                      placeholder="Enter email address"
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

                <h4 className="font-medium text-sm border-b pb-1 mt-4">Terms Setup</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Pricing Model</label>
                    <Select value={formData.pricingModel} onValueChange={(val) => setFormData({ ...formData, pricingModel: val })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="per_hire">Per Hire</SelectItem>
                        <SelectItem value="retainer">Retainer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Commission %</label>
                    <Input
                      type="number"
                      value={formData.commissionPercentage}
                      onChange={(e) => setFormData({ ...formData, commissionPercentage: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                </div>

                <div className="flex space-x-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddClientModal(false);
                      setFormData({ companyName: '', hrContactPerson: '', phone: '', email: '', location: '', industry: '', pricingModel: 'per_hire', commissionPercentage: 8.33, creditPeriod: 30 });
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={async () => {
                      try {
                        await createClient({
                          company_name: formData.companyName,
                          hr_contact_person: formData.hrContactPerson,
                          phone: formData.phone,
                          email: formData.email,
                          location: formData.location,
                          industry: formData.industry,
                          pricing_model: formData.pricingModel as 'per_hire' | 'retainer' | 'percentage',
                          commission_percentage: formData.commissionPercentage,
                          credit_period: formData.creditPeriod,
                          mou_status: 'drafted',
                          assigned_bdm_id: null
                        });
                        await loadClients();
                        setShowAddClientModal(false);
                        setFormData({ companyName: '', hrContactPerson: '', phone: '', email: '', location: '', industry: '', pricingModel: 'per_hire', commissionPercentage: 8.33, creditPeriod: 30 });
                      } catch (error) {
                        console.error('Error creating client:', error);
                        alert("Error inserting client. Check configuration.");
                      }
                    }}
                    disabled={!formData.companyName || !formData.hrContactPerson}
                    className="flex-1"
                  >
                    Save Client
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Client Modal */}
        {showEditClientModal && selectedClient && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">Edit Client</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Company Name</label>
                  <Input
                    placeholder="Enter company name"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">HR Contact Person</label>
                  <Input
                    placeholder="Enter contact person name"
                    value={formData.hrContactPerson}
                    onChange={(e) => setFormData({ ...formData, hrContactPerson: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <Input
                      placeholder="Enter phone number"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <Input
                      placeholder="Enter email address"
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

                <h4 className="font-medium text-sm border-b pb-1 mt-4">Terms Setup</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Pricing Model</label>
                    <Select value={formData.pricingModel} onValueChange={(val) => setFormData({ ...formData, pricingModel: val })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="per_hire">Per Hire</SelectItem>
                        <SelectItem value="retainer">Retainer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Commission %</label>
                    <Input
                      type="number"
                      value={formData.commissionPercentage}
                      onChange={(e) => setFormData({ ...formData, commissionPercentage: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                </div>

                <div className="flex space-x-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowEditClientModal(false);
                      setSelectedClient(null);
                      setFormData({ companyName: '', hrContactPerson: '', phone: '', email: '', location: '', industry: '', pricingModel: 'per_hire', commissionPercentage: 8.33, creditPeriod: 30 });
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={async () => {
                      try {
                        const dbLayerUpdate = {
                          company_name: formData.companyName,
                          hr_contact_person: formData.hrContactPerson,
                          phone: formData.phone,
                          email: formData.email,
                          location: formData.location,
                          industry: formData.industry,
                          pricing_model: formData.pricingModel as 'per_hire' | 'retainer' | 'percentage',
                          commission_percentage: formData.commissionPercentage,
                          credit_period: formData.creditPeriod
                        };

                        await updateClient(selectedClient.id, dbLayerUpdate);
                        await loadClients();
                        setShowEditClientModal(false);
                        setSelectedClient(null);
                        setFormData({ companyName: '', hrContactPerson: '', phone: '', email: '', location: '', industry: '', pricingModel: 'per_hire', commissionPercentage: 8.33, creditPeriod: 30 });
                      } catch (error) {
                        console.error('Error updating client:', error);
                        alert("Error updating client. Check configuration.");
                      }
                    }}
                    disabled={!formData.companyName || !formData.hrContactPerson}
                    className="flex-1"
                  >
                    Update Client
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View Client Details Modal */}
        {showViewClientModal && selectedClient && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto relative shadow-lg">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200"
                onClick={() => {
                  setShowViewClientModal(false);
                  setSelectedClient(null);
                }}
              >
                <span className="text-lg leading-none">×</span>
              </Button>

              <div className="flex items-center gap-4 mb-6 pr-8">
                <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Building2 className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold leading-tight">{selectedClient.companyName}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <StatusBadge status={selectedClient.mouStatus} type="mou" />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-y-5 gap-x-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <div>
                    <span className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Contact Person</span>
                    <div className="text-sm font-medium">{selectedClient.hrContactPerson || '-'}</div>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Industry</span>
                    <div className="text-sm font-medium">{selectedClient.industry || '-'}</div>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Phone</span>
                    <div className="text-sm font-medium flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                      {selectedClient.phone || '-'}
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Email</span>
                    <div className="text-sm font-medium flex items-center gap-2 truncate" title={selectedClient.email}>
                      <Mail className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <span className="truncate">{selectedClient.email || '-'}</span>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <span className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Location</span>
                    <div className="text-sm font-medium flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      {selectedClient.location || '-'}
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-5">
                  <h4 className="text-sm font-semibold mb-4 uppercase tracking-wider text-slate-800">Financial Setup</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="block text-xs text-muted-foreground mb-1">Pricing Model</span>
                      <div className="text-sm font-medium capitalize">{selectedClient.pricingModel?.replace('_', ' ') || '-'}</div>
                    </div>
                    <div>
                      <span className="block text-xs text-muted-foreground mb-1">Commission</span>
                      <div className="text-sm font-medium">{selectedClient.commissionPercentage}%</div>
                    </div>
                    <div>
                      <span className="block text-xs text-muted-foreground mb-1">Credit Period</span>
                      <div className="text-sm font-medium">{selectedClient.creditPeriod} Days</div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-5">
                  <h4 className="text-sm font-semibold mb-3 uppercase tracking-wider text-slate-800">MOU Contract</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="block text-xs text-muted-foreground mb-1">Start Date</span>
                      <div className="text-sm font-medium">
                        {selectedClient.mouStartDate ? format(new Date(selectedClient.mouStartDate), 'PPP') : '-'}
                      </div>
                    </div>
                    <div>
                      <span className="block text-xs text-muted-foreground mb-1">Expiry Date</span>
                      <div className="text-sm font-medium">
                        {selectedClient.mouExpiryDate ? format(new Date(selectedClient.mouExpiryDate), 'PPP') : '-'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-4 text-xs text-muted-foreground text-center">
                  Created {selectedClient.createdAt ? format(new Date(selectedClient.createdAt), 'PPP') : 'Recently'}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center gap-3 pt-6 mt-2 border-t border-border">
                <Button variant="outline" className="flex-1" onClick={() => {
                  setShowViewClientModal(false);
                  setFormData({
                    companyName: selectedClient.companyName,
                    hrContactPerson: selectedClient.hrContactPerson,
                    phone: selectedClient.phone,
                    email: selectedClient.email,
                    location: selectedClient.location,
                    industry: selectedClient.industry,
                    pricingModel: selectedClient.pricingModel,
                    commissionPercentage: selectedClient.commissionPercentage,
                    creditPeriod: selectedClient.creditPeriod
                  });
                  setShowEditClientModal(true);
                }}>
                  Edit Client
                </Button>
                <Button className="flex-1 bg-primary hover:bg-primary/90" onClick={() => navigate('/jobs')}>
                  Review Jobs
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Clients;
