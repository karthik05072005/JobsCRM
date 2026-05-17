import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { getJobs, createJob, updateJob, deleteJob, getClients } from '@/lib/supabase-client';
import { dbJobToJobRequirement, dbClientToClient } from '@/lib/mappers';
import { JobRequirement } from '@/types/crm';
import {
  Search,
  Filter,
  MoreHorizontal,
  MapPin,
  Briefcase,
  Users,
  Calendar,
  DollarSign,
  Plus,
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
import { Progress } from '@/components/ui/progress';
import { format } from 'date-fns';

const Jobs = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [jobs, setJobs] = useState<JobRequirement[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [showAddJobModal, setShowAddJobModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [jobFormData, setJobFormData] = useState({
    title: '',
    client_id: '',
    positions: 1,
    location: '',
    salary: '',
    experience: '',
    skills: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [jobsData, clientsData] = await Promise.all([getJobs(), getClients()]);
      setJobs((jobsData ?? []).map(dbJobToJobRequirement));
      setClients((clientsData ?? []).map(dbClientToClient));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getClient = (clientId: string) => clients.find(c => c.id === clientId);
  const getRecruiter = (recruiterId?: string) => recruiterId ? null : null;

  return (
    <DashboardLayout
      title="Job Requirements"
      subtitle="Track job openings and candidate pipeline"
    >
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { label: 'Total Jobs', value: jobs.length },
            { label: 'Open', value: jobs.filter(j => j.status === 'open').length, color: 'text-success' },
            { label: 'On Hold', value: jobs.filter(j => j.status === 'on_hold').length, color: 'text-warning' },
            { label: 'Candidates Submitted', value: jobs.reduce((acc, j) => acc + j.candidatesSubmitted, 0) },
            { label: 'Joinings', value: jobs.reduce((acc, j) => acc + j.joinings, 0), color: 'text-accent' },
          ].map((stat, i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-4">
              <p className={`text-2xl font-bold ${stat.color || 'text-foreground'}`}>{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-1 gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search jobs..."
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
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="on_hold">On Hold</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            className="bg-primary hover:bg-primary/90"
            onClick={() => setShowAddJobModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Job
          </Button>
        </div>

        {/* Jobs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredJobs.map((job) => {
            const client = getClient(job.clientId);
            const recruiter = getRecruiter(job.recruiterId);
            const progress = job.positions > 0 ? (job.joinings / job.positions) * 100 : 0;

            return (
              <div
                key={job.id}
                className="bg-card border border-border rounded-lg p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge status={job.status} type="job" />
                    </div>
                    <h3 className="font-semibold text-foreground">{job.title}</h3>
                    <p className="text-sm text-muted-foreground">{client?.companyName}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>View Details</DropdownMenuItem>
                      <DropdownMenuItem>Edit Job</DropdownMenuItem>
                      <DropdownMenuItem>Assign Recruiter</DropdownMenuItem>
                      <DropdownMenuItem>View Candidates</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Briefcase className="w-4 h-4" />
                    <span>{job.experience}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <DollarSign className="w-4 h-4" />
                    <span>{job.salary}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="w-4 h-4" />
                    <span>{job.positions} positions</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {job.skills.slice(0, 3).map((skill, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                  {job.skills.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{job.skills.length - 3}
                    </Badge>
                  )}
                </div>

                {/* Pipeline Stats */}
                <div className="border-t border-border pt-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Hiring Progress</span>
                    <span className="font-medium">{job.joinings}/{job.positions} filled</span>
                  </div>
                  <Progress value={progress} className="h-1.5" />

                  <div className="grid grid-cols-4 gap-2 text-center">
                    {[
                      { label: 'Submitted', value: job.candidatesSubmitted },
                      { label: 'Interview', value: job.interviewsScheduled },
                      { label: 'Offers', value: job.offers },
                      { label: 'Joined', value: job.joinings },
                    ].map((stat, i) => (
                      <div key={i}>
                        <p className="text-lg font-semibold text-foreground">{stat.value}</p>
                        <p className="text-xs text-muted-foreground">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer */}
                <div className="border-t border-border pt-3 mt-3 flex items-center justify-between">
                  {recruiter ? (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center">
                        <span className="text-xs font-medium text-accent">{recruiter.name.charAt(0)}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{recruiter.name}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">Unassigned</span>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {format(job.createdAt, 'MMM d')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Job Modal */}
        {showAddJobModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Add New Job</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Job Title</label>
                  <Input
                    placeholder="Enter job title"
                    value={jobFormData.title}
                    onChange={(e) => setJobFormData({ ...jobFormData, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Client</label>
                  <select
                    className="w-full p-2 border rounded-md"
                    value={jobFormData.client_id}
                    onChange={(e) => setJobFormData({ ...jobFormData, client_id: e.target.value })}
                  >
                    <option value="">Select Client</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>{client.companyName}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Positions</label>
                    <Input
                      type="number"
                      min="1"
                      placeholder="Number of positions"
                      value={jobFormData.positions}
                      onChange={(e) => setJobFormData({ ...jobFormData, positions: parseInt(e.target.value) || 1 })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Location</label>
                    <Input
                      placeholder="Job location"
                      value={jobFormData.location}
                      onChange={(e) => setJobFormData({ ...jobFormData, location: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Salary Range</label>
                    <Input
                      placeholder="e.g., 5-8 LPA"
                      value={jobFormData.salary}
                      onChange={(e) => setJobFormData({ ...jobFormData, salary: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Experience Required</label>
                    <Input
                      placeholder="e.g., 2-4 years"
                      value={jobFormData.experience}
                      onChange={(e) => setJobFormData({ ...jobFormData, experience: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Skills (comma-separated)</label>
                  <Input
                    placeholder="e.g., React, Node.js, TypeScript"
                    value={jobFormData.skills}
                    onChange={(e) => setJobFormData({ ...jobFormData, skills: e.target.value })}
                  />
                </div>
                <div className="flex space-x-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddJobModal(false);
                      setJobFormData({
                        title: '',
                        client_id: '',
                        positions: 1,
                        location: '',
                        salary: '',
                        experience: '',
                        skills: ''
                      });
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    disabled={!jobFormData.title || !jobFormData.client_id}
                    onClick={async () => {
                      try {
                        const skillsArray = jobFormData.skills.split(',').map(s => s.trim()).filter(s => s);

                        const newJob = {
                          client_id: jobFormData.client_id,
                          title: jobFormData.title,
                          description: 'Added from CRM dashboard',
                          status: 'open' as const,
                          positions: jobFormData.positions,
                          salary: jobFormData.salary || 'Not specified',
                          location: jobFormData.location || 'Remote',
                          experience: jobFormData.experience || 'Entry level',
                          skills: skillsArray.length > 0 ? skillsArray : ['General'],
                          candidates_submitted: 0,
                          interviews_scheduled: 0,
                          offers: 0,
                          joinings: 0
                        };

                        await createJob(newJob);
                        await loadData();
                        setShowAddJobModal(false);
                        setJobFormData({
                          title: '',
                          client_id: '',
                          positions: 1,
                          location: '',
                          salary: '',
                          experience: '',
                          skills: ''
                        });
                        alert('Job successfully created!');
                      } catch (error) {
                        console.error('Error creating job:', error);
                        alert('Error creating job');
                      }
                    }}
                    className="flex-1"
                  >
                    Add Job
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

export default Jobs;
