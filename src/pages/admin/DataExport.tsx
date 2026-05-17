import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { getLeads, getClients, getJobs, getUsers, getInvoices, getFollowUps } from '@/lib/supabase-client';
import { format, subDays } from 'date-fns';
import { 
  Download, 
  Database, 
  Users, 
  Building2, 
  Briefcase, 
  FileText, 
  Calendar,
  RefreshCw,
  Settings,
  Shield,
  Clock,
  CheckCircle,
  AlertTriangle,
  Eye
} from 'lucide-react';

const DataExport = () => {
  const [leads, setLeads] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [followUps, setFollowUps] = useState<any[]>([]);
  const [selectedEntities, setSelectedEntities] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<string>('all');
  const [format, setFormat] = useState<string>('csv');
  const [loading, setLoading] = useState(true);
  const [exportHistory, setExportHistory] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [leadsData, clientsData, jobsData, usersData, invoicesData, followUpsData] = await Promise.all([
        getLeads(),
        getClients(),
        getJobs(),
        getUsers(),
        getInvoices(),
        getFollowUps()
      ]);
      
      setLeads(leadsData);
      setClients(clientsData);
      setJobs(jobsData);
      setUsers(usersData);
      setInvoices(invoicesData);
      setFollowUps(followUpsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportOptions = [
    { id: 'leads', name: 'Leads', icon: Database, count: leads.length, description: 'All lead records and pipeline data' },
    { id: 'clients', name: 'Clients', icon: Building2, count: clients.length, description: 'Client information and MOU details' },
    { id: 'jobs', name: 'Job Requirements', icon: Briefcase, count: jobs.length, description: 'Job postings and requirements' },
    { id: 'users', name: 'Users', icon: Users, count: users.length, description: 'User accounts and roles' },
    { id: 'invoices', name: 'Invoices', icon: FileText, count: invoices.length, description: 'Financial and billing data' },
    { id: 'followups', name: 'Follow-ups', icon: Calendar, count: followUps.length, description: 'Task and activity logs' }
  ];

  const handleEntityToggle = (entityId: string) => {
    setSelectedEntities(prev => 
      prev.includes(entityId) 
        ? prev.filter(id => id !== entityId)
        : [...prev, entityId]
    );
  };

  const filterDataByDateRange = (data: any[], dateField: string) => {
    if (dateRange === 'all') return data;
    
    const today = new Date();
    let startDate: Date;
    
    switch (dateRange) {
      case '7days':
        startDate = subDays(today, 7);
        break;
      case '30days':
        startDate = subDays(today, 30);
        break;
      case '90days':
        startDate = subDays(today, 90);
        break;
      default:
        return data;
    }
    
    return data.filter(item => {
      const itemDate = new Date(item[dateField]);
      return itemDate >= startDate;
    });
  };

  const generateCSV = (entity: string) => {
    let data: any[] = [];
    let headers: string[] = [];
    
    switch (entity) {
      case 'leads':
        data = filterDataByDateRange(leads, 'created_at');
        headers = ['ID', 'Company Name', 'Contact Person', 'Phone', 'Email', 'Status', 'Assigned BDM', 'Created At'];
        break;
      case 'clients':
        data = filterDataByDateRange(clients, 'created_at');
        headers = ['ID', 'Company Name', 'Industry', 'Location', 'Contact Person', 'Phone', 'Email', 'MOU Status', 'Commission %', 'Created At'];
        break;
      case 'jobs':
        data = filterDataByDateRange(jobs, 'created_at');
        headers = ['ID', 'Title', 'Client', 'Status', 'Positions', 'Salary', 'Location', 'Experience', 'Created At'];
        break;
      case 'users':
        data = users;
        headers = ['ID', 'Name', 'Email', 'Phone', 'Role', 'Status', 'Created At'];
        break;
      case 'invoices':
        data = filterDataByDateRange(invoices, 'created_at');
        headers = ['ID', 'Invoice Number', 'Client', 'Amount', 'Status', 'Due Date', 'Paid Date', 'Created At'];
        break;
      case 'followups':
        data = filterDataByDateRange(followUps, 'created_at');
        headers = ['ID', 'Title', 'Type', 'Due Date', 'Completed', 'Assigned BDM', 'Created At'];
        break;
    }
    
    const csvContent = [
      headers.join(','),
      ...data.map(item => {
        switch (entity) {
          case 'leads':
            return [
              item.id,
              item.company_name,
              item.hr_contact_person || '',
              item.phone || '',
              item.email || '',
              item.status,
              item.assigned_bdm_id || '',
              format(new Date(item.created_at), 'yyyy-MM-dd HH:mm:ss')
            ].join(',');
          case 'clients':
            return [
              item.id,
              item.company_name,
              item.industry || '',
              item.location || '',
              item.hr_contact_person || '',
              item.phone || '',
              item.email || '',
              item.mou_status,
              item.commission_percentage,
              format(new Date(item.created_at), 'yyyy-MM-dd HH:mm:ss')
            ].join(',');
          case 'jobs':
            return [
              item.id,
              item.title,
              item.client_id || '',
              item.status,
              item.positions,
              item.salary || '',
              item.location || '',
              item.experience || '',
              format(new Date(item.created_at), 'yyyy-MM-dd HH:mm:ss')
            ].join(',');
          case 'users':
            return [
              item.id,
              item.name,
              item.email,
              item.phone,
              item.role,
              item.status,
              format(new Date(item.created_at), 'yyyy-MM-dd HH:mm:ss')
            ].join(',');
          case 'invoices':
            return [
              item.id,
              item.invoice_number,
              item.client_id || '',
              item.amount,
              item.status,
              item.due_date,
              item.paid_date || '',
              format(new Date(item.created_at), 'yyyy-MM-dd HH:mm:ss')
            ].join(',');
          case 'followups':
            return [
              item.id,
              item.title,
              item.type,
              item.due_date,
              item.completed,
              item.assigned_bdm_id || '',
              format(new Date(item.created_at), 'yyyy-MM-dd HH:mm:ss')
            ].join(',');
          default:
            return '';
        }
      })
    ].join('\n');
    
    return csvContent;
  };

  const generateJSON = (entity: string) => {
    let data: any[] = [];
    
    switch (entity) {
      case 'leads':
        data = filterDataByDateRange(leads, 'created_at');
        break;
      case 'clients':
        data = filterDataByDateRange(clients, 'created_at');
        break;
      case 'jobs':
        data = filterDataByDateRange(jobs, 'created_at');
        break;
      case 'users':
        data = users;
        break;
      case 'invoices':
        data = filterDataByDateRange(invoices, 'created_at');
        break;
      case 'followups':
        data = filterDataByDateRange(followUps, 'created_at');
        break;
    }
    
    return JSON.stringify(data, null, 2);
  };

  const handleExport = () => {
    if (selectedEntities.length === 0) {
      alert('Please select at least one entity to export');
      return;
    }

    selectedEntities.forEach(entity => {
      let content: string;
      let fileName: string;
      let mimeType: string;
      
      if (format === 'csv') {
        content = generateCSV(entity);
        fileName = `${entity}-export-${format(new Date(), 'yyyy-MM-dd')}.csv`;
        mimeType = 'text/csv';
      } else {
        content = generateJSON(entity);
        fileName = `${entity}-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
        mimeType = 'application/json';
      }
      
      const blob = new Blob([content], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      window.URL.revokeObjectURL(url);
    });

    // Add to export history
    const newExport = {
      id: Date.now().toString(),
      entities: selectedEntities,
      format,
      dateRange,
      timestamp: new Date().toISOString(),
      status: 'completed'
    };
    
    setExportHistory(prev => [newExport, ...prev].slice(0, 10));
    setSelectedEntities([]);
  };

  const getTotalRecords = () => {
    return selectedEntities.reduce((total, entity) => {
      switch (entity) {
        case 'leads':
          return total + filterDataByDateRange(leads, 'created_at').length;
        case 'clients':
          return total + filterDataByDateRange(clients, 'created_at').length;
        case 'jobs':
          return total + filterDataByDateRange(jobs, 'created_at').length;
        case 'users':
          return total + users.length;
        case 'invoices':
          return total + filterDataByDateRange(invoices, 'created_at').length;
        case 'followups':
          return total + filterDataByDateRange(followUps, 'created_at').length;
        default:
          return total;
      }
    }, 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Data Export</h1>
          <p className="text-muted-foreground">Control data export and backups</p>
        </div>
        <Button onClick={loadData}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Export Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Database className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{leads.length + clients.length + jobs.length}</p>
                <p className="text-sm text-muted-foreground">Total Records</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{users.length}</p>
                <p className="text-sm text-muted-foreground">Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <FileText className="w-8 h-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">{invoices.length}</p>
                <p className="text-sm text-muted-foreground">Invoices</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Calendar className="w-8 h-8 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{followUps.length}</p>
                <p className="text-sm text-muted-foreground">Activities</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Export Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Export Configuration</CardTitle>
          <CardDescription>Configure your data export settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Entity Selection */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Select Data to Export</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {exportOptions.map((option) => (
                <div key={option.id} className="flex items-start space-x-3 p-4 border rounded-lg">
                  <Checkbox
                    id={option.id}
                    checked={selectedEntities.includes(option.id)}
                    onCheckedChange={() => handleEntityToggle(option.id)}
                  />
                  <div className="flex-1">
                    <label htmlFor={option.id} className="flex items-center space-x-2 cursor-pointer">
                      <option.icon className="w-5 h-5 text-muted-foreground" />
                      <span className="font-medium">{option.name}</span>
                      <Badge variant="secondary">{option.count}</Badge>
                    </label>
                    <p className="text-sm text-muted-foreground mt-1">{option.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Export Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-lg font-semibold mb-4">Date Range</h3>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select date range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="7days">Last 7 Days</SelectItem>
                  <SelectItem value="30days">Last 30 Days</SelectItem>
                  <SelectItem value="90days">Last 90 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Export Format</h3>
              <Select value={format} onValueChange={setFormat}>
                <SelectTrigger>
                  <SelectValue placeholder="Select format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV (Excel Compatible)</SelectItem>
                  <SelectItem value="json">JSON (Developer Format)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Export Summary */}
          <div className="bg-muted/50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">Export Summary</p>
                <p className="text-sm text-muted-foreground">
                  {selectedEntities.length} entities selected • {getTotalRecords()} records total
                </p>
              </div>
              <Button 
                onClick={handleExport}
                disabled={selectedEntities.length === 0}
                size="lg"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Data
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Export History */}
      <Card>
        <CardHeader>
          <CardTitle>Export History</CardTitle>
          <CardDescription>Recent data exports and backups</CardDescription>
        </CardHeader>
        <CardContent>
          {exportHistory.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Download className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No export history available</p>
            </div>
          ) : (
            <div className="space-y-3">
              {exportHistory.map((exportItem) => (
                <div key={exportItem.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <div>
                      <p className="font-medium">
                        {exportItem.entities.join(', ')} • {exportItem.format.toUpperCase()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(exportItem.timestamp), 'MMM dd, yyyy HH:mm')} • {exportItem.dateRange}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline">{exportItem.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DataExport;
