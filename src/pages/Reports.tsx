import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Download,
  FileText,
  Users,
  DollarSign,
  FileCheck,
  Clock,
  BarChart3,
  TrendingUp,
  Building2,
  UserCog,
} from 'lucide-react';

const reports = [
  {
    title: 'Lead Conversion Report',
    description: 'Track lead sources, conversion rates, and pipeline efficiency',
    icon: Users,
    category: 'Sales',
    formats: ['Excel', 'PDF'],
  },
  {
    title: 'Revenue by Client',
    description: 'Client-wise revenue breakdown and payment history',
    icon: DollarSign,
    category: 'Finance',
    formats: ['Excel', 'PDF'],
  },
  {
    title: 'MOU Expiry Report',
    description: 'Upcoming MOU expirations and renewal tracking',
    icon: FileCheck,
    category: 'Compliance',
    formats: ['Excel', 'PDF'],
  },
  {
    title: 'Payment Due Report',
    description: 'Outstanding invoices and overdue payments summary',
    icon: Clock,
    category: 'Finance',
    formats: ['Excel', 'PDF'],
  },
  {
    title: 'Recruiter Performance',
    description: 'Recruiter-wise submissions, offers, and joining stats',
    icon: UserCog,
    category: 'Operations',
    formats: ['Excel', 'PDF'],
  },
  {
    title: 'Monthly Sales Summary',
    description: 'Comprehensive monthly sales and revenue overview',
    icon: BarChart3,
    category: 'Sales',
    formats: ['Excel', 'PDF'],
  },
  {
    title: 'Client Acquisition Report',
    description: 'New client trends and acquisition metrics',
    icon: Building2,
    category: 'Sales',
    formats: ['Excel', 'PDF'],
  },
  {
    title: 'Pipeline Analysis',
    description: 'Deal pipeline stages and win/loss analysis',
    icon: TrendingUp,
    category: 'Sales',
    formats: ['Excel', 'PDF'],
  },
];

const categoryColors: Record<string, string> = {
  Sales: 'bg-info/10 text-info',
  Finance: 'bg-success/10 text-success',
  Compliance: 'bg-warning/10 text-warning',
  Operations: 'bg-chart-3/10 text-chart-3',
};

const Reports = () => {
  return (
    <DashboardLayout 
      title="Reports" 
      subtitle="Generate and download business reports"
    >
      <div className="space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Reports Available', value: reports.length },
            { label: 'Generated Today', value: 0 },
            { label: 'Scheduled', value: 0 },
            { label: 'Downloads This Week', value: 0 },
          ].map((stat, i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-4">
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Reports Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((report, i) => (
            <Card key={i} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <report.icon className="w-6 h-6 text-primary" />
                  </div>
                  <span className={`status-badge text-xs ${categoryColors[report.category]}`}>
                    {report.category}
                  </span>
                </div>
                <CardTitle className="text-lg mt-3">{report.title}</CardTitle>
                <CardDescription>{report.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  {report.formats.map((format, j) => (
                    <Button key={j} variant="outline" size="sm" className="flex-1" onClick={() => alert(`Downloading ${report.title} in ${format} format`)}>
                      <Download className="w-4 h-4 mr-2" />
                      {format}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Custom Report Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Custom Report Builder
            </CardTitle>
            <CardDescription>
              Create custom reports with specific date ranges and filters
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 flex-wrap">
              <Button variant="outline" onClick={() => alert('Date range selector')}>
                Select Date Range
              </Button>
              <Button variant="outline" onClick={() => alert('Metrics selector')}>
                Choose Metrics
              </Button>
              <Button variant="outline" onClick={() => alert('Filters selector')}>
                Add Filters
              </Button>
              <Button className="bg-primary hover:bg-primary/90" onClick={() => alert('Generating custom report')}>
                Generate Custom Report
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Reports;
