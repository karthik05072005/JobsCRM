import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getUsers, getClients, getJobs, getInvoices } from '@/lib/supabase-client';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Building2, 
  Briefcase, 
  DollarSign,
  Target,
  Award,
  Activity,
  Calendar,
  RefreshCw,
  Download
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const PerformanceAnalytics = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [periodFilter, setPeriodFilter] = useState<string>('6months');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersData, clientsData, jobsData, invoicesData] = await Promise.all([
        getUsers(),
        getClients(),
        getJobs(),
        getInvoices()
      ]);
      
      setUsers(usersData);
      setClients(clientsData);
      setJobs(jobsData);
      setInvoices(invoicesData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const bdms = users.filter(user => user.role === 'bdm');
  const recruiters = users.filter(user => user.role === 'recruiter');

  const calculateBDMPerformance = (bdm: any) => {
    const bdmClients = clients.filter(c => c.assigned_bdm_id === bdm.id);
    const bdmInvoices = invoices.filter(inv => 
      bdmClients.some(client => client.id === inv.client_id)
    );
    
    const revenue = bdmInvoices.filter(i => i.status === 'paid').reduce((sum, inv) => sum + inv.amount, 0);
    const outstanding = bdmInvoices.filter(i => i.status === 'pending' || i.status === 'overdue').reduce((sum, inv) => sum + inv.amount, 0);
    const leadsConverted = bdmClients.length;
    const activeMOUs = bdmClients.filter(c => c.mou_status === 'signed').length;
    
    // Calculate performance score (0-100)
    const revenueScore = Math.min((revenue / 1000000) * 20, 20); // Max 20 points for revenue
    const clientScore = Math.min((leadsConverted / 10) * 20, 20); // Max 20 points for clients
    const mouScore = Math.min((activeMOUs / 5) * 20, 20); // Max 20 points for MOUs
    const collectionScore = outstanding === 0 ? 20 : Math.max(20 - (outstanding / 100000) * 10, 0); // Max 20 points for collections
    const activityScore = 20; // Base activity score
    
    const totalScore = revenueScore + clientScore + mouScore + collectionScore + activityScore;
    
    return {
      name: bdm.name,
      revenue,
      outstanding,
      clients: leadsConverted,
      activeMOUs,
      totalInvoices: bdmInvoices.length,
      performanceScore: Math.round(totalScore),
      rank: 0 // Will be calculated below
    };
  };

  const calculateRecruiterPerformance = (recruiter: any) => {
    const recruiterJobs = jobs.filter(j => j.assigned_recruiter_id === recruiter.id);
    
    const totalSubmissions = recruiterJobs.reduce((sum, job) => sum + job.candidates_submitted, 0);
    const totalInterviews = recruiterJobs.reduce((sum, job) => sum + job.interviews_scheduled, 0);
    const totalOffers = recruiterJobs.reduce((sum, job) => sum + job.offers, 0);
    const totalJoinings = recruiterJobs.reduce((sum, job) => sum + job.joinings, 0);
    
    // Calculate performance metrics
    const interviewRate = totalSubmissions > 0 ? (totalInterviews / totalSubmissions) * 100 : 0;
    const offerRate = totalInterviews > 0 ? (totalOffers / totalInterviews) * 100 : 0;
    const joiningRate = totalOffers > 0 ? (totalJoinings / totalOffers) * 100 : 0;
    
    // Calculate performance score (0-100)
    const submissionScore = Math.min((totalSubmissions / 50) * 25, 25); // Max 25 points for submissions
    const interviewScore = Math.min(interviewRate * 0.25, 25); // Max 25 points for interview rate
    const offerScore = Math.min(offerRate * 0.25, 25); // Max 25 points for offer rate
    const joiningScore = Math.min(joiningRate * 0.25, 25); // Max 25 points for joining rate
    
    const totalScore = submissionScore + interviewScore + offerScore + joiningScore;
    
    return {
      name: recruiter.name,
      submissions: totalSubmissions,
      interviews: totalInterviews,
      offers: totalOffers,
      joinings: totalJoinings,
      interviewRate: Math.round(interviewRate),
      offerRate: Math.round(offerRate),
      joiningRate: Math.round(joiningRate),
      performanceScore: Math.round(totalScore),
      rank: 0 // Will be calculated below
    };
  };

  const bdmPerformance = bdms.map(calculateBDMPerformance).sort((a, b) => b.performanceScore - a.performanceScore);
  const recruiterPerformance = recruiters.map(calculateRecruiterPerformance).sort((a, b) => b.performanceScore - a.performanceScore);

  // Assign ranks
  bdmPerformance.forEach((perf, index) => perf.rank = index + 1);
  recruiterPerformance.forEach((perf, index) => perf.rank = index + 1);

  const getMonthlyRevenueData = () => {
    const months = [];
    const today = new Date();
    const monthsBack = periodFilter === '3months' ? 3 : periodFilter === '6months' ? 6 : 12;
    
    for (let i = monthsBack - 1; i >= 0; i--) {
      const month = subMonths(today, i);
      const monthStart = startOfMonth(month);
      const monthEnd = endOfMonth(month);
      
      const monthRevenue = invoices.filter(inv => {
        const paidDate = inv.paid_date ? new Date(inv.paid_date) : null;
        return paidDate && 
               paidDate >= monthStart && 
               paidDate <= monthEnd &&
               inv.status === 'paid';
      }).reduce((sum, inv) => sum + inv.amount, 0);
      
      months.push({
        month: format(month, 'MMM yyyy'),
        revenue: monthRevenue / 100000 // Convert to lakhs
      });
    }
    
    return months;
  };

  const getPerformanceDistribution = () => {
    const excellent = bdmPerformance.filter(p => p.performanceScore >= 80).length + 
                      recruiterPerformance.filter(p => p.performanceScore >= 80).length;
    const good = bdmPerformance.filter(p => p.performanceScore >= 60 && p.performanceScore < 80).length + 
                 recruiterPerformance.filter(p => p.performanceScore >= 60 && p.performanceScore < 80).length;
    const average = bdmPerformance.filter(p => p.performanceScore >= 40 && p.performanceScore < 60).length + 
                    recruiterPerformance.filter(p => p.performanceScore >= 40 && p.performanceScore < 60).length;
    const poor = bdmPerformance.filter(p => p.performanceScore < 40).length + 
                recruiterPerformance.filter(p => p.performanceScore < 40).length;
    
    return [
      { name: 'Excellent (80-100)', value: excellent, color: '#10b981' },
      { name: 'Good (60-79)', value: good, color: '#3b82f6' },
      { name: 'Average (40-59)', value: average, color: '#f59e0b' },
      { name: 'Poor (0-39)', value: poor, color: '#ef4444' }
    ];
  };

  const monthlyRevenueData = getMonthlyRevenueData();
  const performanceDistribution = getPerformanceDistribution();

  const getPerformanceColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Award className="w-4 h-4 text-yellow-500" />;
    if (rank === 2) return <Award className="w-4 h-4 text-gray-400" />;
    if (rank === 3) return <Award className="w-4 h-4 text-orange-600" />;
    return <span className="text-sm text-muted-foreground">#{rank}</span>;
  };

  const handleExportReport = () => {
    const csvContent = [
      ['BDM Performance Report'],
      ['Rank', 'Name', 'Revenue (₹)', 'Clients', 'Active MOUs', 'Performance Score'],
      ...bdmPerformance.map(bdm => [
        bdm.rank,
        bdm.name,
        bdm.revenue.toString(),
        bdm.clients.toString(),
        bdm.activeMOUs.toString(),
        bdm.performanceScore.toString()
      ]),
      [],
      ['Recruiter Performance Report'],
      ['Rank', 'Name', 'Submissions', 'Interviews', 'Offers', 'Joinings', 'Performance Score'],
      ...recruiterPerformance.map(rec => [
        rec.rank,
        rec.name,
        rec.submissions.toString(),
        rec.interviews.toString(),
        rec.offers.toString(),
        rec.joinings.toString(),
        rec.performanceScore.toString()
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Performance Analytics</h1>
          <p className="text-muted-foreground">View recruiter & BDM performance metrics</p>
        </div>
        <div className="flex space-x-2">
          <Select value={periodFilter} onValueChange={setPeriodFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3months">Last 3 Months</SelectItem>
              <SelectItem value="6months">Last 6 Months</SelectItem>
              <SelectItem value="12months">Last 12 Months</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleExportReport}>
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button onClick={loadData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{bdms.length}</p>
                <p className="text-sm text-muted-foreground">Total BDMs</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Briefcase className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{recruiters.length}</p>
                <p className="text-sm text-muted-foreground">Total Recruiters</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-8 h-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">
                  {bdms.length > 0 ? Math.round(bdmPerformance.reduce((sum, bdm) => sum + bdm.performanceScore, 0) / bdms.length) : 0}%
                </p>
                <p className="text-sm text-muted-foreground">Avg BDM Score</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Target className="w-8 h-8 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">
                  {recruiters.length > 0 ? Math.round(recruiterPerformance.reduce((sum, rec) => sum + rec.performanceScore, 0) / recruiters.length) : 0}%
                </p>
                <p className="text-sm text-muted-foreground">Avg Recruiter Score</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
            <CardDescription>Monthly revenue over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyRevenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`₹${Number(value).toFixed(1)}L`, 'Revenue']} />
                <Line type="monotone" dataKey="revenue" stroke="#8884d8" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance Distribution</CardTitle>
            <CardDescription>Overall performance score distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={performanceDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {performanceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* BDM Performance Table */}
      <Card>
        <CardHeader>
          <CardTitle>BDM Performance Rankings</CardTitle>
          <CardDescription>Top performing Business Development Managers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Rank</th>
                  <th className="text-left p-2">Name</th>
                  <th className="text-left p-2">Revenue</th>
                  <th className="text-left p-2">Clients</th>
                  <th className="text-left p-2">Active MOUs</th>
                  <th className="text-left p-2">Performance Score</th>
                </tr>
              </thead>
              <tbody>
                {bdmPerformance.map((bdm) => (
                  <tr key={bdm.name} className="border-b">
                    <td className="p-2">
                      <div className="flex items-center space-x-2">
                        {getRankIcon(bdm.rank)}
                      </div>
                    </td>
                    <td className="p-2 font-medium">{bdm.name}</td>
                    <td className="p-2">₹{(bdm.revenue / 100000).toFixed(1)}L</td>
                    <td className="p-2">{bdm.clients}</td>
                    <td className="p-2">{bdm.activeMOUs}</td>
                    <td className="p-2">
                      <Badge className={getPerformanceColor(bdm.performanceScore)}>
                        {bdm.performanceScore}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Recruiter Performance Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recruiter Performance Rankings</CardTitle>
          <CardDescription>Top performing Recruiters</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Rank</th>
                  <th className="text-left p-2">Name</th>
                  <th className="text-left p-2">Submissions</th>
                  <th className="text-left p-2">Interviews</th>
                  <th className="text-left p-2">Offers</th>
                  <th className="text-left p-2">Joinings</th>
                  <th className="text-left p-2">Performance Score</th>
                </tr>
              </thead>
              <tbody>
                {recruiterPerformance.map((recruiter) => (
                  <tr key={recruiter.name} className="border-b">
                    <td className="p-2">
                      <div className="flex items-center space-x-2">
                        {getRankIcon(recruiter.rank)}
                      </div>
                    </td>
                    <td className="p-2 font-medium">{recruiter.name}</td>
                    <td className="p-2">{recruiter.submissions}</td>
                    <td className="p-2">{recruiter.interviews}</td>
                    <td className="p-2">{recruiter.offers}</td>
                    <td className="p-2">{recruiter.joinings}</td>
                    <td className="p-2">
                      <Badge className={getPerformanceColor(recruiter.performanceScore)}>
                        {recruiter.performanceScore}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PerformanceAnalytics;
