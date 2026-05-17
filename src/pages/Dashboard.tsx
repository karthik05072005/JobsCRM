import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { getLeads, getClients, getJobs, getFollowUps, getAlerts, getInvoices } from '@/lib/supabase-client';
import { PerformanceGauge } from '@/components/dashboard/PerformanceGauge';
import { MOUSummaryCard } from '@/components/dashboard/MOUSummaryCard';
import { format } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import { KPICard } from '@/components/dashboard/KPICard';
import { AlertsCard } from '@/components/dashboard/AlertsCard';
import { FollowUpsCard } from '@/components/dashboard/FollowUpsCard';
import { RevenueChart } from '@/components/dashboard/RevenueChart';
import { RecruiterPerformance } from '@/components/dashboard/RecruiterPerformance';
import { PipelineChart } from '@/components/dashboard/PipelineChart';
import { useNavigate } from 'react-router-dom';
import { Client, Invoice, Lead } from '@/types/crm';
import {
  Users,
  Building2,
  Briefcase,
  UserCog,
  TrendingUp,
  DollarSign,
  Clock,
  AlertTriangle,
  Settings,
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [metrics, setMetrics] = useState({
    totalLeads: 0,
    activeClients: 0,
    activeJobRequirements: 0,
    recruitersAssigned: 0,
    dealsInPipeline: 0,
    pipelineValue: 0,
    revenueThisMonth: 0,
    outstandingPayments: 0,
    followUpsDueToday: 0,
    slaWarnings: 0,
    performanceVsTarget: 0,
    targetRevenue: 0,
    mouSummary: {
      drafted: 0,
      sent: 0,
      signed: 0,
      expired: 0,
    }
  });
  const [loading, setLoading] = useState(true);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [pipelineData, setPipelineData] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [leads, clients, jobs, followUps, alerts, invoices] = await Promise.all([
        getLeads(),
        getClients(),
        getJobs(),
        getFollowUps(),
        getAlerts(),
        getInvoices()
      ]);

      const today = new Date();
      const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

      setMetrics({
        totalLeads: leads.length,
        activeClients: clients.filter(c => c.mou_status === 'signed').length,
        activeJobRequirements: jobs.filter(j => j.status === 'open').length,
        recruitersAssigned: 0, // TODO: Calculate from users table
        dealsInPipeline: leads.filter(l => l.status === 'negotiation').length,
        pipelineValue: 0, // TODO: Calculate from leads value
        revenueThisMonth: invoices.filter(i =>
          i.status === 'paid' && new Date(i.paid_date || '') >= thisMonth
        ).reduce((sum, inv) => sum + inv.amount, 0),
        outstandingPayments: invoices.filter(i => i.status === 'pending' || i.status === 'overdue')
          .reduce((sum, inv) => sum + inv.amount, 0),
        followUpsDueToday: followUps.filter(f =>
          new Date(f.due_date).toDateString() === today.toDateString() && !f.completed
        ).length,
        slaWarnings: alerts.filter(a => a.severity === 'warning').length,
        performanceVsTarget: 0, // TODO: Calculate from targets
        targetRevenue: 0, // TODO: Get from system config
        mouSummary: {
          drafted: clients.filter(c => c.mou_status === 'drafted').length,
          sent: clients.filter(c => c.mou_status === 'sent').length,
          signed: clients.filter(c => c.mou_status === 'signed').length,
          expired: clients.filter(c => c.mou_status === 'expired').length,
        }
      });

      // Calculate Revenue Chart Data
      const months: { [key: string]: { revenue: number, target: number } } = {};
      invoices.forEach(inv => {
        // We'll use created_at as a proxy for the 'month' the revenue belongs to.
        const monthYear = format(inv.created_at ? new Date(inv.created_at) : new Date(), 'MMM yy');
        if (!months[monthYear]) months[monthYear] = { revenue: 0, target: 0 }; // Target logic is hardcoded, would pull from a targets system really

        months[monthYear].revenue += inv.amount;
      });

      const processedRevenueData = Object.keys(months).map(key => ({
        month: key,
        revenue: months[key].revenue,
        target: months[key].target // static target for simplicity
      }));

      // In real life, might want to sort this chronologically, but keeping simple
      setRevenueData(processedRevenueData.slice(-6).reverse()); // Take last 6 months

      // Calculate Pipeline Chart Data
      const pipelineCounts: Record<string, number> = {
        'Qualification': 0,
        'Proposal': 0,
        'Negotiation': 0,
        'Closing': 0,
        'Review': 0
      };

      const colorMap: Record<string, string> = {
        'Qualification': 'hsl(199, 89%, 48%)',
        'Proposal': 'hsl(262, 83%, 58%)',
        'Negotiation': 'hsl(38, 92%, 50%)',
        'Closing': 'hsl(152, 69%, 40%)',
        'Review': 'hsl(0, 0%, 50%)'
      };

      leads.forEach(l => {
        if (l.status === 'won' || l.status === 'lost') return; // Skip closed deals 

        // Map status cleanly to name
        let name = 'Qualification';
        if (l.status === 'proposal') name = 'Proposal';
        if (l.status === 'negotiation') name = 'Negotiation';
        if (l.status === 'review') name = 'Review';

        // This makes sure if the lead is purely new / interested / followup etc it falls to Qualification
        pipelineCounts[name]++;
      });

      const processedPipelineData = Object.keys(pipelineCounts)
        .filter(key => pipelineCounts[key] > 0)
        .map(key => ({
          name: key,
          value: pipelineCounts[key],
          color: colorMap[key] || colorMap['Qualification']
        }));

      setPipelineData(processedPipelineData);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    if (value >= 10000000) {
      return `₹${(value / 10000000).toFixed(2)}Cr`;
    }
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`;
    }
    return `₹${value.toLocaleString('en-IN')}`;
  };

  const isAdminUser = user?.role === 'admin';

  return (
    <DashboardLayout
      title="Jobsnexgen CRM"
      subtitle="Complete recruitment management system"
    >
      <div className="space-y-6">
        {/* Top KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total Leads"
            value={metrics.totalLeads}
            icon={<Users className="w-6 h-6" />}
            trend={metrics.totalLeads > 0 ? { value: 0, isPositive: true } : undefined}
          />
          <KPICard
            title="Active Clients"
            value={metrics.activeClients}
            icon={<Building2 className="w-6 h-6" />}
            trend={metrics.activeClients > 0 ? { value: 0, isPositive: true } : undefined}
          />
          <KPICard
            title="Active Job Requirements"
            value={metrics.activeJobRequirements}
            icon={<Briefcase className="w-6 h-6" />}
            trend={metrics.activeJobRequirements > 0 ? { value: 0, isPositive: true } : undefined}
          />
          <KPICard
            title="Recruiters Assigned"
            value={metrics.recruitersAssigned}
            icon={<UserCog className="w-6 h-6" />}
            trend={metrics.recruitersAssigned > 0 ? { value: 0, isPositive: true } : undefined}
          />
        </div>

        {/* Revenue and Performance Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <RevenueChart data={revenueData} />
          </div>
          <div className="space-y-6">
            <PerformanceGauge
              value={metrics.performanceVsTarget}
              target={100}
              label="Performance vs Target"
            />
            <MOUSummaryCard
              drafted={metrics.mouSummary.drafted}
              sent={metrics.mouSummary.sent}
              signed={metrics.mouSummary.signed}
              expired={metrics.mouSummary.expired}
            />
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <PipelineChart data={pipelineData} />
          <AlertsCard alerts={[]} />
          <FollowUpsCard followUps={[]} />
        </div>

        {/* Admin-only features */}
        {isAdminUser && (
          <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">🔧 Admin Control Panel</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <button onClick={() => navigate('/admin')} className="block p-4 bg-white rounded-lg border hover:shadow-md transition-shadow">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <Settings className="w-6 h-6 text-blue-600" />
                  </div>
                  <p className="text-sm font-medium text-blue-900">Admin Dashboard</p>
                  <p className="text-xs text-blue-700">Full system control</p>
                </div>
              </button>
              <button onClick={() => navigate('/admin/users')} className="block p-4 bg-white rounded-lg border hover:shadow-md transition-shadow">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <p className="text-sm font-medium text-blue-900">Manage Users</p>
                  <p className="text-xs text-blue-700">Create & manage BDMs</p>
                </div>
              </button>
              <button onClick={() => navigate('/admin/clients')} className="block p-4 bg-white rounded-lg border hover:shadow-md transition-shadow">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <Building2 className="w-6 h-6 text-blue-600" />
                  </div>
                  <p className="text-sm font-medium text-blue-900">Client Management</p>
                  <p className="text-xs text-blue-700">Assign & manage clients</p>
                </div>
              </button>
              <button onClick={() => navigate('/admin/reports')} className="block p-4 bg-white rounded-lg border hover:shadow-md transition-shadow">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <AlertTriangle className="w-6 h-6 text-blue-600" />
                  </div>
                  <p className="text-sm font-medium text-blue-900">Reports & Audit</p>
                  <p className="text-xs text-blue-700">Analytics & logs</p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* BDM-only features */}
        {!isAdminUser && (
          <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-lg">
            <h3 className="text-lg font-semibold text-green-900 mb-4">📋 Your BDM Dashboard</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <p className="text-sm font-medium text-green-900">Your Clients</p>
                <p className="text-xs text-green-700">Manage assigned clients</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Briefcase className="w-6 h-6 text-green-600" />
                </div>
                <p className="text-sm font-medium text-green-900">Job Requirements</p>
                <p className="text-xs text-green-700">Track hiring needs</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
                <p className="text-sm font-medium text-green-900">Revenue Tracking</p>
                <p className="text-xs text-green-700">Your commissions</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Clock className="w-6 h-6 text-green-600" />
                </div>
                <p className="text-sm font-medium text-green-900">Follow-ups</p>
                <p className="text-xs text-green-700">Client reminders</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
