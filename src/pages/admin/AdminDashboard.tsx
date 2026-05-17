import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  Building2, 
  DollarSign, 
  FileText,
  Settings,
  Shield,
  TrendingUp,
  Activity,
  Eye,
  Database,
  Lock,
  Download,
  Globe,
  AlertTriangle,
  UserPlus,
  Edit,
  Trash2,
  ArrowRight
} from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const adminFeatures = [
    {
      title: 'User Management',
      description: 'Create, edit & delete BDM, Recruiter & HR users',
      icon: Users,
      route: '/admin/users',
      color: 'bg-blue-500',
      stats: { label: 'Total Users', value: '0', change: '+0' }
    },
    {
      title: 'Client Management',
      description: 'Assign BDMs to clients, change ownership',
      icon: Building2,
      route: '/admin/clients',
      color: 'bg-green-500',
      stats: { label: 'Active Clients', value: '0', change: '+0' }
    },
    {
      title: 'Lead Management',
      description: 'View all leads and BDM performance',
      icon: TrendingUp,
      route: '/admin/leads',
      color: 'bg-purple-500',
      stats: { label: 'Total Leads', value: '0', change: '+0' }
    },
    {
      title: 'MOU Management',
      description: 'View all MOUs and manage agreements',
      icon: FileText,
      route: '/admin/mou',
      color: 'bg-orange-500',
      stats: { label: 'Active MOUs', value: '0', change: '+0' }
    },
    {
      title: 'Revenue & Finance',
      description: 'View all revenue and financial data',
      icon: DollarSign,
      route: '/admin/revenue',
      color: 'bg-yellow-500',
      stats: { label: 'Total Revenue', value: '₹0', change: '+0' }
    },
    {
      title: 'Candidate Database',
      description: 'View full candidate database',
      icon: Database,
      route: '/admin/candidates',
      color: 'bg-pink-500',
      stats: { label: 'Total Candidates', value: '0', change: '+0' }
    },
    {
      title: 'Performance Analytics',
      description: 'View recruiter & BDM performance',
      icon: Activity,
      route: '/admin/performance',
      color: 'bg-indigo-500',
      stats: { label: 'Performance Score', value: '0%', change: '+0%' }
    },
    {
      title: 'System Configuration',
      description: 'Set commission rules, pricing & security',
      icon: Settings,
      route: '/admin/system',
      color: 'bg-gray-500',
      stats: { label: 'Config Rules', value: '0', change: '+0' }
    },
    {
      title: 'Audit Logs',
      description: 'View system audit logs and activities',
      icon: Shield,
      route: '/admin/audit',
      color: 'bg-red-500',
      stats: { label: 'Recent Activities', value: '0', change: '+0' }
    },
    {
      title: 'Data Export',
      description: 'Control data export and backups',
      icon: Download,
      route: '/admin/export',
      color: 'bg-cyan-500',
      stats: { label: 'Exports Available', value: '0', change: '+0' }
    },
    {
      title: 'Integrations',
      description: 'Control social media & integrations',
      icon: Globe,
      route: '/admin/integrations',
      color: 'bg-lime-500',
      stats: { label: 'Active Integrations', value: '0', change: '+0' }
    }
  ];

  const quickActions = [
    {
      title: 'Create New User',
      description: 'Add BDM, Recruiter or HR',
      icon: UserPlus,
      action: () => navigate('/admin/users')
    },
    {
      title: 'Assign Client',
      description: 'Assign client to BDM',
      icon: ArrowRight,
      action: () => navigate('/admin/clients')
    },
    {
      title: 'View Audit Logs',
      description: 'Check system activities',
      icon: Eye,
      action: () => navigate('/admin/reports')
    },
    {
      title: 'Export Data',
      description: 'Download reports',
      icon: Download,
      action: () => navigate('/admin/reports')
    }
  ];

  const systemStats = [
    { label: 'Total Revenue', value: '₹0', icon: DollarSign, change: '+0%' },
    { label: 'Active BDMs', value: '0', icon: Users, change: '+0' },
    { label: 'Total Clients', value: '0', icon: Building2, change: '+0' },
    { label: 'Placements', value: '0', icon: TrendingUp, change: '+0' },
    { label: 'MOU Signed', value: '0', icon: FileText, change: '+0' },
    { label: 'System Uptime', value: '100%', icon: Activity, change: '+0%' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Complete control of Jobsnexgen CRM system</p>
        </div>
        <Button onClick={() => navigate('/dashboard')} variant="outline">
          Back to Main Dashboard
        </Button>
      </div>

      {/* System Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {systemStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <div className={`p-2 ${stat.icon === DollarSign ? 'bg-green-100' : 
                              stat.icon === Users ? 'bg-blue-100' : 
                              stat.icon === Building2 ? 'bg-purple-100' : 
                              stat.icon === TrendingUp ? 'bg-orange-100' : 
                              stat.icon === FileText ? 'bg-pink-100' : 
                              'bg-gray-100'} rounded-lg`}>
                  <stat.icon className={`w-6 h-6 ${
                    stat.icon === DollarSign ? 'text-green-600' : 
                    stat.icon === Users ? 'text-blue-600' : 
                    stat.icon === Building2 ? 'text-purple-600' : 
                    stat.icon === TrendingUp ? 'text-orange-600' : 
                    stat.icon === FileText ? 'text-pink-600' : 
                    'text-gray-600'
                  }`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-xs text-green-600">{stat.change}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Admin Features */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {adminFeatures.map((feature, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate(feature.route)}>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className={`p-3 ${feature.color} rounded-lg`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{feature.stats.value}</p>
                  <p className="text-sm text-muted-foreground">{feature.stats.label}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-green-600">{feature.stats.change}</p>
                  <p className="text-xs text-muted-foreground">vs last month</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="w-5 h-5 mr-2" />
            Quick Actions
          </CardTitle>
          <CardDescription>Common administrative tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="outline"
                onClick={action.action}
                className="h-20 flex flex-col items-center justify-center space-y-2 hover:bg-primary hover:text-primary-foreground"
              >
                <action.icon className="w-6 h-6" />
                <span className="text-sm">{action.title}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              System Security
            </CardTitle>
            <CardDescription>Security status and settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Lock className="w-4 h-4 text-green-600" />
                <span>Two-Factor Auth</span>
              </div>
              <span className="text-sm text-green-600">Enabled</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Eye className="w-4 h-4 text-green-600" />
                <span>Audit Logging</span>
              </div>
              <span className="text-sm text-green-600">Active</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Database className="w-4 h-4 text-green-600" />
                <span>Data Backup</span>
              </div>
              <span className="text-sm text-green-600">Daily</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600" />
                <span>Failed Logins</span>
              </div>
              <span className="text-sm text-yellow-600">3 today</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Globe className="w-5 h-5 mr-2" />
              Integrations
            </CardTitle>
            <CardDescription>Third-party service status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Twilio SMS</span>
              </div>
              <span className="text-sm text-green-600">Connected</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Email Service</span>
              </div>
              <span className="text-sm text-green-600">Active</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span>Payment Gateway</span>
              </div>
              <span className="text-sm text-yellow-600">Testing</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                <span>Social Media</span>
              </div>
              <span className="text-sm text-gray-600">Disabled</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="w-5 h-5 mr-2" />
            Recent System Activities
          </CardTitle>
          <CardDescription>Latest administrative actions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="text-center text-muted-foreground py-8">
              <p>No recent activities</p>
              <p className="text-sm">System is ready for use</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
