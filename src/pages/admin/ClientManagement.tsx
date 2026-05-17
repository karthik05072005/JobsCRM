import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Building2, 
  Users, 
  Search,
  Edit,
  Trash2,
  ArrowRight,
  DollarSign,
  Calendar,
  UserCheck,
  Briefcase
} from 'lucide-react';

interface Client {
  id: string;
  name: string;
  industry: string;
  status: 'active' | 'inactive' | 'prospect';
  assignedBdm: string;
  bdmId: string;
  revenue: number;
  mouStatus: 'signed' | 'pending' | 'expired';
  joinedDate: string;
  lastContact: string;
  requirements: number;
}

const mockClients: Client[] = [];

const mockBDMs: { id: string; name: string }[] = [];

const ClientManagement = () => {
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedBDM, setSelectedBDM] = useState<string>('all');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        client.industry.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || client.status === selectedStatus;
    const matchesBDM = selectedBDM === 'all' || client.bdmId === selectedBDM;
    return matchesSearch && matchesStatus && matchesBDM;
  });

  const handleAssignBDM = (client: Client) => {
    setSelectedClient(client);
    setShowAssignModal(true);
  };

  const handleReassign = (clientId: string, newBdmId: string) => {
    const bdmName = mockBDMs.find(b => b.id === newBdmId)?.name || 'Unassigned';
    setClients(clients.map(client => 
      client.id === clientId 
        ? { ...client, assignedBdm: bdmName, bdmId: newBdmId }
        : client
    ));
    setShowAssignModal(false);
    setSelectedClient(null);
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-red-100 text-red-800',
      prospect: 'bg-yellow-100 text-yellow-800'
    };
    return (
      <Badge className={variants[status as keyof typeof variants]}>
        {status.toUpperCase()}
      </Badge>
    );
  };

  const getMouBadge = (status: string) => {
    const variants = {
      signed: 'bg-blue-100 text-blue-800',
      pending: 'bg-orange-100 text-orange-800',
      expired: 'bg-red-100 text-red-800'
    };
    return (
      <Badge className={variants[status as keyof typeof variants]}>
        {status.toUpperCase()}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Client Management</h1>
          <p className="text-muted-foreground">View all clients, assign BDMs, and change ownership</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-green-100 rounded-lg">
                <Building2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{clients.filter(c => c.status === 'active').length}</p>
                <p className="text-sm text-muted-foreground">Active Clients</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">₹{clients.reduce((sum, c) => sum + c.revenue, 0).toLocaleString('en-IN')}</p>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Briefcase className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{clients.reduce((sum, c) => sum + c.requirements, 0)}</p>
                <p className="text-sm text-muted-foreground">Total Requirements</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Users className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{clients.filter(c => c.bdmId === '').length}</p>
                <p className="text-sm text-muted-foreground">Unassigned</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>All Clients</CardTitle>
            <div className="flex space-x-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search clients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="prospect">Prospect</SelectItem>
                </SelectContent>
              </Select>
              <Select value={selectedBDM} onValueChange={setSelectedBDM}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="BDM" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All BDMs</SelectItem>
                  {mockBDMs.map(bdm => (
                    <SelectItem key={bdm.id} value={bdm.id}>{bdm.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Client</th>
                  <th className="text-left p-2">Industry</th>
                  <th className="text-left p-2">Status</th>
                  <th className="text-left p-2">Assigned BDM</th>
                  <th className="text-left p-2">Revenue</th>
                  <th className="text-left p-2">MOU Status</th>
                  <th className="text-left p-2">Requirements</th>
                  <th className="text-left p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => (
                  <tr key={client.id} className="border-b hover:bg-muted/50">
                    <td className="p-2">
                      <div>
                        <p className="font-medium">{client.name}</p>
                        <p className="text-sm text-muted-foreground">ID: {client.id}</p>
                      </div>
                    </td>
                    <td className="p-2">{client.industry}</td>
                    <td className="p-2">{getStatusBadge(client.status)}</td>
                    <td className="p-2">
                      <div className="flex items-center space-x-2">
                        <UserCheck className="w-4 h-4" />
                        <span>{client.assignedBdm}</span>
                        {client.bdmId && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAssignBDM(client)}
                          >
                            <ArrowRight className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </td>
                    <td className="p-2 font-medium">₹{client.revenue.toLocaleString('en-IN')}</td>
                    <td className="p-2">{getMouBadge(client.mouStatus)}</td>
                    <td className="p-2">{client.requirements}</td>
                    <td className="p-2">
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" onClick={() => alert(`Editing client: ${client.name}`)}>
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => alert(`Deleting client: ${client.name}`)}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {showAssignModal && selectedClient && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Reassign Client</CardTitle>
              <CardDescription>
                Change BDM assignment for {selectedClient.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="bdm">Assign to BDM</Label>
                <Select onValueChange={(value) => handleReassign(selectedClient.id, value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select BDM" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Unassigned</SelectItem>
                    {mockBDMs.map(bdm => (
                      <SelectItem key={bdm.id} value={bdm.id}>{bdm.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex space-x-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setShowAssignModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ClientManagement;
