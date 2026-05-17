import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getUsers } from '@/lib/supabase-client';
import { Recruiter } from '@/types/crm';
import { 
  Search, 
  MoreHorizontal,
  Phone,
  Mail,
  Briefcase,
  Users,
  TrendingUp,
  Award,
  Plus,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

const Recruiters = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [recruiters, setRecruiters] = useState<Recruiter[]>([]);
  const [showAddRecruiterModal, setShowAddRecruiterModal] = useState(false);

  useEffect(() => {
    loadRecruiters();
  }, []);

  const loadRecruiters = async () => {
    try {
      const users = await getUsers();
      // Filter users with recruiter role and map to Recruiter type
      const recruiterData: Recruiter[] = users
        .filter((u: any) => u.role === 'recruiter')
        .map((u: any) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          submissions: 0,
          interviews: 0,
          offers: 0,
          joinings: 0,
          activeJobs: 0
        }));
      setRecruiters(recruiterData);
    } catch (error) {
      console.error('Error loading recruiters:', error);
    }
  };

  const filteredRecruiters = recruiters.filter(r => 
    r.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getConversionRate = (recruiter: Recruiter) => {
    if (recruiter.submissions === 0) return 0;
    return (recruiter.joinings / recruiter.submissions) * 100;
  };

  const getPerformanceLevel = (rate: number) => {
    if (rate >= 15) return { label: 'Excellent', color: 'text-success bg-success/10' };
    if (rate >= 10) return { label: 'Good', color: 'text-info bg-info/10' };
    if (rate >= 5) return { label: 'Average', color: 'text-warning bg-warning/10' };
    return { label: 'Needs Improvement', color: 'text-danger bg-danger/10' };
  };

  const totalStats = {
    submissions: recruiters.reduce((acc, r) => acc + r.submissions, 0),
    interviews: recruiters.reduce((acc, r) => acc + r.interviews, 0),
    offers: recruiters.reduce((acc, r) => acc + r.offers, 0),
    joinings: recruiters.reduce((acc, r) => acc + r.joinings, 0),
  };

  return (
    <DashboardLayout 
      title="Recruiter Management" 
      subtitle="Track recruiter performance and job assignments"
    >
      <div className="space-y-6">
        {/* Overall Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Submissions', value: totalStats.submissions, icon: Users },
            { label: 'Interviews', value: totalStats.interviews, icon: Briefcase },
            { label: 'Offers', value: totalStats.offers, icon: TrendingUp },
            { label: 'Joinings', value: totalStats.joinings, icon: Award },
          ].map((stat, i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-5 h-5 text-primary" />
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
          <div className="relative flex-1 sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search recruiters..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button 
            className="bg-primary hover:bg-primary/90"
            onClick={() => setShowAddRecruiterModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Recruiter
          </Button>
        </div>

        {/* Recruiters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecruiters.map((recruiter) => {
            const conversionRate = getConversionRate(recruiter);
            const performance = getPerformanceLevel(conversionRate);
            const maxMetric = Math.max(recruiter.submissions, recruiter.interviews, recruiter.offers, recruiter.joinings);

            return (
              <div 
                key={recruiter.id}
                className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                      <span className="text-primary-foreground font-semibold text-lg">
                        {recruiter.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{recruiter.name}</h3>
                      <span className={cn("status-badge text-xs", performance.color)}>
                        {performance.label}
                      </span>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>View Profile</DropdownMenuItem>
                      <DropdownMenuItem>Assign Jobs</DropdownMenuItem>
                      <DropdownMenuItem>View Performance</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Contact Info */}
                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="w-4 h-4" />
                    <span>{recruiter.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="w-4 h-4" />
                    <span>{recruiter.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Briefcase className="w-4 h-4" />
                    <span>{recruiter.activeJobs} active jobs</span>
                  </div>
                </div>

                {/* Metrics */}
                <div className="border-t border-border pt-4 space-y-3">
                  {[
                    { label: 'Submissions', value: recruiter.submissions, color: 'bg-info' },
                    { label: 'Interviews', value: recruiter.interviews, color: 'bg-chart-3' },
                    { label: 'Offers', value: recruiter.offers, color: 'bg-warning' },
                    { label: 'Joinings', value: recruiter.joinings, color: 'bg-success' },
                  ].map((metric, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{metric.label}</span>
                        <span className="font-medium text-foreground">{metric.value}</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={cn("h-full rounded-full transition-all", metric.color)}
                          style={{ width: `${maxMetric > 0 ? (metric.value / maxMetric) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Conversion Rate */}
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Conversion Rate</span>
                    <span className={cn("text-lg font-bold", 
                      conversionRate >= 10 ? 'text-success' : 
                      conversionRate >= 5 ? 'text-warning' : 'text-danger'
                    )}>
                      {conversionRate.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Recruiter Modal */}
        {showAddRecruiterModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Add New Recruiter</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <Input placeholder="Enter recruiter name" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <Input placeholder="Enter email address" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <Input placeholder="Enter phone number" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Specialization</label>
                  <Input placeholder="e.g., IT, Healthcare, Finance" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Experience</label>
                  <Input placeholder="e.g., 3 years" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Location</label>
                  <Input placeholder="Enter location" />
                </div>
                <div className="flex space-x-2 pt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowAddRecruiterModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={() => {
                      // Add recruiter logic here
                      setShowAddRecruiterModal(false);
                    }}
                    className="flex-1"
                  >
                    Add Recruiter
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Recruiters;
