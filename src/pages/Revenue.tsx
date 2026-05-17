import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/status-badge';
import { getInvoices, getClients } from '@/lib/supabase-client';
import { Invoice } from '@/types/crm';
import {
  Search,
  Filter,
  MoreHorizontal,
  DollarSign,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle,
  Download,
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
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format } from 'date-fns';

const monthlyRevenue = [
  { month: 'Aug', revenue: 1800000, collected: 1650000 },
  { month: 'Sep', revenue: 2200000, collected: 2000000 },
  { month: 'Oct', revenue: 2500000, collected: 2300000 },
  { month: 'Nov', revenue: 2100000, collected: 1900000 },
  { month: 'Dec', revenue: 2800000, collected: 2500000 },
  { month: 'Jan', revenue: 2450000, collected: 1920000 },
];

const formatCurrency = (value: number) => {
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }
  return `₹${value.toLocaleString('en-IN')}`;
};

const Revenue = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<any[]>([]); // To store client names for lookup
  const [loading, setLoading] = useState(true);
  const [calculatedMonthlyRevenue, setCalculatedMonthlyRevenue] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [invData, cliData] = await Promise.all([
        getInvoices(),
        getClients()
      ]);

      const formattedInvoices = invData.map(inv => ({
        ...inv,
        invoiceNumber: inv.invoice_number,
        clientId: inv.client_id,
        dueDate: inv.due_date ? new Date(inv.due_date) : new Date(),
        paidDate: inv.paid_date ? new Date(inv.paid_date) : undefined
      })) as unknown as Invoice[];

      setInvoices(formattedInvoices);
      setClients(cliData);

      // Simple calculation for the chart data based on invoices
      const months: { [key: string]: { revenue: number, collected: number } } = {};

      formattedInvoices.forEach(inv => {
        const monthYear = format(inv.createdAt ? new Date(inv.createdAt) : new Date(), 'MMM yy');
        if (!months[monthYear]) months[monthYear] = { revenue: 0, collected: 0 };

        months[monthYear].revenue += inv.amount;
        if (inv.status === 'paid') {
          months[monthYear].collected += inv.amount;
        }
      });

      const processedChartData = Object.keys(months).map(key => ({
        month: key,
        revenue: months[key].revenue,
        collected: months[key].collected
      }));

      // In real life, might want to sort this chronologically, but keeping simple
      setCalculatedMonthlyRevenue(processedChartData.slice(-6));

    } catch (err) {
      console.error('Failed to fetch data for Revenue:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredInvoices = invoices.filter(invoice => {
    const client = clients.find(c => c.id === invoice.clientId);
    const matchesSearch = client?.company_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalRevenue = invoices.reduce((acc, inv) => acc + inv.amount, 0);
  const paidAmount = invoices.filter(i => i.status === 'paid').reduce((acc, inv) => acc + inv.amount, 0);
  const pendingAmount = invoices.filter(i => ['pending', 'sent'].includes(i.status)).reduce((acc, inv) => acc + inv.amount, 0);
  const overdueAmount = invoices.filter(i => i.status === 'overdue').reduce((acc, inv) => acc + inv.amount, 0);

  return (
    <DashboardLayout
      title="Revenue & Payments"
      subtitle="Track invoices and revenue collection"
    >
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Revenue', value: formatCurrency(totalRevenue), icon: DollarSign, color: 'text-foreground bg-muted' },
            { label: 'Collected', value: formatCurrency(paidAmount), icon: CheckCircle, color: 'text-success bg-success/10' },
            { label: 'Pending', value: formatCurrency(pendingAmount), icon: Clock, color: 'text-warning bg-warning/10' },
            { label: 'Overdue', value: formatCurrency(overdueAmount), icon: AlertTriangle, color: 'text-danger bg-danger/10' },
          ].map((stat, i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="bg-card border border-border rounded-lg p-12 text-center text-muted-foreground">
            Loading revenue data...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Trend */}
            <div className="bg-card border border-border rounded-lg p-5">
              <h3 className="font-semibold text-foreground mb-4">Revenue Trend</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={calculatedMonthlyRevenue} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(172, 66%, 40%)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(172, 66%, 40%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={formatCurrency} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(value: number) => [formatCurrency(value), '']} />
                    <Area type="monotone" dataKey="revenue" stroke="hsl(var(--accent))" strokeWidth={2} fill="url(#revenueGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Collection vs Revenue */}
            <div className="bg-card border border-border rounded-lg p-5">
              <h3 className="font-semibold text-foreground mb-4">Collection vs Revenue</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={calculatedMonthlyRevenue} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={formatCurrency} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(value: number) => [formatCurrency(value), '']} />
                    <Bar dataKey="revenue" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="collected" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-muted" />
                  <span className="text-sm text-muted-foreground">Revenue</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-accent" />
                  <span className="text-sm text-muted-foreground">Collected</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-1 gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search invoices..."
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
                <SelectItem value="generated">Generated</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" onClick={() => alert('Exporting revenue data')}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>

        {/* Invoices Table */}
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="font-semibold">Invoice ID</TableHead>
                <TableHead className="font-semibold">Client</TableHead>
                <TableHead className="font-semibold">Amount</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="font-semibold">Due Date</TableHead>
                <TableHead className="font-semibold">Paid Date</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">Loading invoices...</TableCell>
                </TableRow>
              ) : filteredInvoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">No invoices found matching your criteria</TableCell>
                </TableRow>
              ) : filteredInvoices.map((invoice) => {
                const client = clients.find(c => c.id === invoice.clientId);
                return (
                  <TableRow key={invoice.id} className="hover:bg-muted/20">
                    <TableCell>
                      <span className="font-mono text-sm">{invoice.invoiceNumber}</span>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{client?.company_name || 'Unknown Client'}</p>
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold">{formatCurrency(invoice.amount)}</span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={invoice.status} type="invoice" />
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{format(invoice.dueDate, 'MMM d, yyyy')}</span>
                    </TableCell>
                    <TableCell>
                      {invoice.paidDate ? (
                        <span className="text-sm">{format(invoice.paidDate, 'MMM d, yyyy')}</span>
                      ) : (
                        <span className="text-sm text-muted-foreground">—</span>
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
                          <DropdownMenuItem>View Invoice</DropdownMenuItem>
                          <DropdownMenuItem>Send Reminder</DropdownMenuItem>
                          <DropdownMenuItem>Mark as Paid</DropdownMenuItem>
                          <DropdownMenuItem>Download PDF</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Revenue;
