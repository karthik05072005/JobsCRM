import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/status-badge';
import { getClients } from '@/lib/supabase-client';
import { Client } from '@/types/crm';
import {
  Search,
  Filter,
  MoreHorizontal,
  Building2,
  Calendar,
  FileText,
  Upload,
  AlertTriangle,
  CheckCircle,
  Clock,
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
import { format, differenceInDays, addDays } from 'date-fns';
import { Progress } from '@/components/ui/progress';

const MOU = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const data = await getClients();
      // Map DatabaseClient to frontend Client type for MOU visualization
      const mappedClients = data.map(dbClient => ({
        ...dbClient,
        companyName: dbClient.company_name,
        mouStatus: dbClient.mou_status,
        mouStartDate: dbClient.mou_start_date ? new Date(dbClient.mou_start_date) : undefined,
        mouExpiryDate: dbClient.mou_expiry_date ? new Date(dbClient.mou_expiry_date) : undefined,
      })) as unknown as Client[];
      setClients(mappedClients);
    } catch (err) {
      console.error("Failed to fetch clients for MOU status:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.companyName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMou = statusFilter === 'all' || client.mouStatus === statusFilter;
    return matchesSearch && matchesMou;
  });

  const getExpiryInfo = (client: Client) => {
    if (!client.mouExpiryDate) return null;
    const daysLeft = differenceInDays(client.mouExpiryDate, new Date());
    if (daysLeft < 0) return { text: 'Expired', color: 'text-danger', urgent: true };
    if (daysLeft <= 15) return { text: `${daysLeft} days left`, color: 'text-danger', urgent: true };
    if (daysLeft <= 30) return { text: `${daysLeft} days left`, color: 'text-warning', urgent: true };
    return { text: `${daysLeft} days left`, color: 'text-muted-foreground', urgent: false };
  };

  const getMouProgress = (client: Client) => {
    if (!client.mouStartDate || !client.mouExpiryDate) return 0;
    const total = differenceInDays(client.mouExpiryDate, client.mouStartDate);
    const elapsed = differenceInDays(new Date(), client.mouStartDate);
    return Math.min(Math.max((elapsed / total) * 100, 0), 100);
  };

  return (
    <DashboardLayout
      title="MOU & Agreements"
      subtitle="Track memorandum of understanding status"
    >
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { label: 'Drafted', value: clients.filter(c => c.mouStatus === 'drafted').length, icon: FileText, color: 'text-muted-foreground bg-muted' },
            { label: 'Sent', value: clients.filter(c => c.mouStatus === 'sent').length, icon: Clock, color: 'text-info bg-info/10' },
            { label: 'Signed', value: clients.filter(c => c.mouStatus === 'signed').length, icon: CheckCircle, color: 'text-success bg-success/10' },
            { label: 'Expiring Soon', value: clients.filter(c => c.mouExpiryDate && differenceInDays(c.mouExpiryDate, new Date()) <= 30 && differenceInDays(c.mouExpiryDate, new Date()) > 0).length, icon: AlertTriangle, color: 'text-warning bg-warning/10' },
            { label: 'Expired', value: clients.filter(c => c.mouStatus === 'expired').length, icon: AlertTriangle, color: 'text-danger bg-danger/10' },
          ].map((stat, i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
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
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Status" />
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
        </div>

        {/* MOU Table */}
        {loading ? (
          <div className="bg-card border border-border rounded-lg p-12 text-center text-muted-foreground">
            Loading MOU data...
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="bg-card border border-border rounded-lg p-12 text-center text-muted-foreground">
            No MOU records found matching your criteria.
          </div>
        ) : (
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="font-semibold">Client</TableHead>
                  <TableHead className="font-semibold">MOU Status</TableHead>
                  <TableHead className="font-semibold">Start Date</TableHead>
                  <TableHead className="font-semibold">Expiry Date</TableHead>
                  <TableHead className="font-semibold">Progress</TableHead>
                  <TableHead className="font-semibold">Document</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.map((client) => {
                  const expiryInfo = getExpiryInfo(client);
                  const progress = getMouProgress(client);

                  return (
                    <TableRow key={client.id} className="hover:bg-muted/20">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{client.companyName}</p>
                            <p className="text-xs text-muted-foreground">{client.industry || '—'}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={client.mouStatus} type="mou" />
                      </TableCell>
                      <TableCell>
                        {client.mouStartDate ? (
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="text-sm">{format(client.mouStartDate, 'MMM d, yyyy')}</span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {client.mouExpiryDate ? (
                          <div>
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                              <span className="text-sm">{format(client.mouExpiryDate, 'MMM d, yyyy')}</span>
                            </div>
                            {expiryInfo && (
                              <p className={`text-xs mt-0.5 ${expiryInfo.color}`}>
                                {expiryInfo.urgent && <AlertTriangle className="w-3 h-3 inline mr-1" />}
                                {expiryInfo.text}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="w-40">
                        {client.mouStartDate && client.mouExpiryDate ? (
                          <div className="space-y-1">
                            <Progress value={progress} className="h-1.5" />
                            <p className="text-xs text-muted-foreground">{Math.round(progress)}% elapsed</p>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {client.mouDocumentUrl ? (
                          <Button variant="outline" size="sm" className="text-xs" onClick={() => alert(`Viewing MOU for ${client.companyName}`)}>
                            <FileText className="w-3.5 h-3.5 mr-1.5" />
                            View
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" className="text-xs" onClick={() => alert(`Uploading MOU for ${client.companyName}`)}>
                            <Upload className="w-3.5 h-3.5 mr-1.5" />
                            Upload
                          </Button>
                        )}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>View MOU</DropdownMenuItem>
                            <DropdownMenuItem>Update Status</DropdownMenuItem>
                            <DropdownMenuItem>Send Reminder</DropdownMenuItem>
                            <DropdownMenuItem>Initiate Renewal</DropdownMenuItem>
                            <DropdownMenuItem className="text-danger">Terminate</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MOU;
