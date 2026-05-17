import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getClients, updateClient, getUsers } from '@/lib/supabase-client';
import { format, addDays, isAfter, isBefore } from 'date-fns';
import { 
  Search, 
  Filter, 
  FileText,
  Calendar,
  Building2,
  User,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  Download,
  Eye,
  Edit,
  RefreshCw
} from 'lucide-react';

const MOUManagement = () => {
  const [clients, setClients] = useState<any[]>([]);
  const [bdms, setBdms] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [clientsData, usersData] = await Promise.all([
        getClients(),
        getUsers()
      ]);
      
      setClients(clientsData);
      setBdms(usersData.filter(user => user.role === 'bdm'));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.hr_contact_person?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || client.mou_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    const colors = {
      drafted: 'bg-gray-100 text-gray-800',
      sent: 'bg-blue-100 text-blue-800',
      signed: 'bg-green-100 text-green-800',
      expired: 'bg-red-100 text-red-800',
      terminated: 'bg-orange-100 text-orange-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    const icons = {
      drafted: <Clock className="w-4 h-4" />,
      sent: <FileText className="w-4 h-4" />,
      signed: <CheckCircle className="w-4 h-4" />,
      expired: <XCircle className="w-4 h-4" />,
      terminated: <AlertTriangle className="w-4 h-4" />
    };
    return icons[status as keyof typeof icons] || <Clock className="w-4 h-4" />;
  };

  const getBdmName = (bdmId: string) => {
    const bdm = bdms.find(b => b.id === bdmId);
    return bdm?.name || 'Unassigned';
  };

  const getMOUStatus = (client: any) => {
    if (!client.mou_start_date || !client.mou_expiry_date) {
      return { status: client.mou_status, isExpiringSoon: false, isExpired: false };
    }

    const today = new Date();
    const expiryDate = new Date(client.mou_expiry_date);
    const thirtyDaysFromNow = addDays(today, 30);

    const isExpired = isAfter(today, expiryDate);
    const isExpiringSoon = !isExpired && isAfter(thirtyDaysFromNow, expiryDate);

    return {
      status: isExpired ? 'expired' : client.mou_status,
      isExpiringSoon,
      isExpired
    };
  };

  const handleStatusChange = async (clientId: string, newStatus: string) => {
    try {
      const updateData: any = { mou_status: newStatus };
      
      if (newStatus === 'signed') {
        updateData.mou_start_date = new Date().toISOString().split('T')[0];
        updateData.mou_expiry_date = addDays(new Date(), 365).toISOString().split('T')[0];
      }
      
      await updateClient(clientId, updateData);
      await loadData();
    } catch (error) {
      console.error('Error updating MOU status:', error);
    }
  };

  const handleExtendMOU = async (clientId: string) => {
    try {
      const client = clients.find(c => c.id === clientId);
      if (client && client.mou_expiry_date) {
        const currentExpiry = new Date(client.mou_expiry_date);
        const newExpiry = addDays(currentExpiry, 365);
        
        await updateClient(clientId, {
          mou_expiry_date: newExpiry.toISOString().split('T')[0],
          mou_status: 'signed'
        });
        await loadData();
      }
    } catch (error) {
      console.error('Error extending MOU:', error);
    }
  };

  const expiringSoonMOUs = clients.filter(client => {
    const mouStatus = getMOUStatus(client);
    return mouStatus.isExpiringSoon && !mouStatus.isExpired;
  });

  const expiredMOUs = clients.filter(client => {
    const mouStatus = getMOUStatus(client);
    return mouStatus.isExpired;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">MOU Management</h1>
          <p className="text-muted-foreground">Manage all Memorandum of Understanding agreements</p>
        </div>
        <Button onClick={loadData}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Alert Cards */}
      {(expiringSoonMOUs.length > 0 || expiredMOUs.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {expiringSoonMOUs.length > 0 && (
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="flex items-center text-orange-800">
                  <AlertTriangle className="w-5 h-5 mr-2" />
                  MOUs Expiring Soon
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-orange-800">
                  {expiringSoonMOUs.length} MOU(s) will expire within 30 days
                </p>
                <div className="mt-2 space-y-1">
                  {expiringSoonMOUs.slice(0, 3).map(client => (
                    <div key={client.id} className="text-sm text-orange-700">
                      {client.company_name} - Expires {format(new Date(client.mou_expiry_date), 'MMM dd, yyyy')}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
          
          {expiredMOUs.length > 0 && (
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="flex items-center text-red-800">
                  <XCircle className="w-5 h-5 mr-2" />
                  Expired MOUs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-red-800">
                  {expiredMOUs.length} MOU(s) have expired
                </p>
                <div className="mt-2 space-y-1">
                  {expiredMOUs.slice(0, 3).map(client => (
                    <div key={client.id} className="text-sm text-red-700">
                      {client.company_name} - Expired {format(new Date(client.mou_expiry_date), 'MMM dd, yyyy')}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <FileText className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{clients.length}</p>
                <p className="text-sm text-muted-foreground">Total MOUs</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{clients.filter(c => c.mou_status === 'signed').length}</p>
                <p className="text-sm text-muted-foreground">Active MOUs</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-8 h-8 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{expiringSoonMOUs.length}</p>
                <p className="text-sm text-muted-foreground">Expiring Soon</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <XCircle className="w-8 h-8 text-red-500" />
              <div>
                <p className="text-2xl font-bold">{expiredMOUs.length}</p>
                <p className="text-sm text-muted-foreground">Expired</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <Input
                placeholder="Search clients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="drafted">Drafted</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="signed">Signed</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="terminated">Terminated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* MOUs Table */}
      <Card>
        <CardHeader>
          <CardTitle>All MOUs</CardTitle>
          <CardDescription>
            Showing {filteredClients.length} of {clients.length} MOUs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned BDM</TableHead>
                <TableHead>Commission</TableHead>
                <TableHead>Credit Period</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.map((client) => {
                const mouStatus = getMOUStatus(client);
                return (
                  <TableRow key={client.id} className={mouStatus.isExpired ? 'bg-red-50' : mouStatus.isExpiringSoon ? 'bg-orange-50' : ''}>
                    <TableCell className="font-medium">{client.company_name}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(mouStatus.status)}>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(mouStatus.status)}
                          <span>{mouStatus.status.charAt(0).toUpperCase() + mouStatus.status.slice(1)}</span>
                        </div>
                      </Badge>
                    </TableCell>
                    <TableCell>{getBdmName(client.assigned_bdm_id)}</TableCell>
                    <TableCell>{client.commission_percentage}%</TableCell>
                    <TableCell>{client.credit_period} days</TableCell>
                    <TableCell>
                      {client.mou_start_date ? format(new Date(client.mou_start_date), 'MMM dd, yyyy') : 'Not set'}
                    </TableCell>
                    <TableCell>
                      {client.mou_expiry_date ? (
                        <div className={mouStatus.isExpired ? 'text-red-600 font-medium' : mouStatus.isExpiringSoon ? 'text-orange-600 font-medium' : ''}>
                          {format(new Date(client.mou_expiry_date), 'MMM dd, yyyy')}
                        </div>
                      ) : 'Not set'}
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4" />
                        </Button>
                        <Select
                          value={client.mou_status}
                          onValueChange={(value) => handleStatusChange(client.id, value)}
                        >
                          <SelectTrigger className="w-[120px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="drafted">Drafted</SelectItem>
                            <SelectItem value="sent">Sent</SelectItem>
                            <SelectItem value="signed">Signed</SelectItem>
                            <SelectItem value="expired">Expired</SelectItem>
                            <SelectItem value="terminated">Terminated</SelectItem>
                          </SelectContent>
                        </Select>
                        {mouStatus.status === 'signed' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleExtendMOU(client.id)}
                          >
                            <RefreshCw className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default MOUManagement;
