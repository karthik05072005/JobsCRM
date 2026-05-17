import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { getFollowUps, createFollowUp, updateFollowUp, deleteFollowUp, DatabaseFollowUp } from '@/lib/supabase-client';
import { FollowUp } from '@/types/crm';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  Phone,
  Mail,
  Users,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { format, isToday, isTomorrow, isPast, isThisWeek } from 'date-fns';
import { cn } from '@/lib/utils';

const typeIcons = {
  call: Phone,
  email: Mail,
  meeting: Users,
  other: Calendar,
};

const typeColors = {
  call: 'text-info bg-info/10 border-info/20',
  email: 'text-chart-3 bg-chart-3/10 border-chart-3/20',
  meeting: 'text-success bg-success/10 border-success/20',
  other: 'text-muted-foreground bg-muted border-border',
};

const FollowUps = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFollowUps();
  }, []);

  const loadFollowUps = async () => {
    try {
      setLoading(true);
      const data = await getFollowUps();
      setFollowUps(data);
    } catch (error) {
      console.error('Error loading follow-ups:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredFollowUps = followUps.filter(f => {
    const matchesSearch = f.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || f.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const todayTasks = filteredFollowUps.filter(f => isToday(f.dueDate) && !f.completed);
  const overdueTasks = filteredFollowUps.filter(f => isPast(f.dueDate) && !isToday(f.dueDate) && !f.completed);
  const upcomingTasks = filteredFollowUps.filter(f => !isPast(f.dueDate) && !isToday(f.dueDate) && !f.completed);
  const completedTasks = filteredFollowUps.filter(f => f.completed);

  const toggleComplete = async (id: string) => {
    try {
      const followUp = followUps.find(f => f.id === id);
      if (followUp) {
        await updateFollowUp(id, { completed: !followUp.completed });
        await loadFollowUps();
      }
    } catch (error) {
      console.error('Error updating follow-up:', error);
    }
  };

  const getEntity = (followUp: FollowUp) => {
    if (followUp.clientId) {
      return `Client ID: ${followUp.clientId}`;
    }
    if (followUp.leadId) {
      return `Lead ID: ${followUp.leadId}`;
    }
    return null;
  };

  const TaskCard = ({ task, showDate = false }: { task: FollowUp; showDate?: boolean }) => {
    const Icon = typeIcons[task.type];
    const isOverdue = isPast(task.dueDate) && !isToday(task.dueDate) && !task.completed;

    return (
      <div className={cn(
        "bg-card border rounded-lg p-4 transition-all hover:shadow-md",
        task.completed && "opacity-60",
        isOverdue && "border-danger/30 bg-danger/5"
      )}>
        <div className="flex items-start gap-3">
          <Checkbox 
            checked={task.completed}
            onCheckedChange={() => toggleComplete(task.id)}
            className="mt-1"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={cn("p-1.5 rounded-lg border", typeColors[task.type])}>
                <Icon className="w-3.5 h-3.5" />
              </span>
              <span className={cn(
                "font-medium text-foreground",
                task.completed && "line-through"
              )}>
                {task.title}
              </span>
              {isOverdue && (
                <span className="status-badge bg-danger/10 text-danger text-xs">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Overdue
                </span>
              )}
            </div>

            {task.description && (
              <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{task.description}</p>
            )}

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              {getEntity(task) && (
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {getEntity(task)}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {showDate 
                  ? format(task.dueDate, 'MMM d, h:mm a')
                  : format(task.dueDate, 'h:mm a')
                }
              </span>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Edit</DropdownMenuItem>
              <DropdownMenuItem>Add Notes</DropdownMenuItem>
              <DropdownMenuItem>Reschedule</DropdownMenuItem>
              <DropdownMenuItem className="text-danger">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout 
      title="Follow-ups & Tasks" 
      subtitle="Manage your daily tasks and follow-ups"
    >
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Due Today', value: todayTasks.length, color: 'text-info bg-info/10', icon: Calendar },
            { label: 'Overdue', value: overdueTasks.length, color: 'text-danger bg-danger/10', icon: AlertCircle },
            { label: 'Upcoming', value: upcomingTasks.length, color: 'text-warning bg-warning/10', icon: Clock },
            { label: 'Completed', value: completedTasks.length, color: 'text-success bg-success/10', icon: CheckCircle2 },
          ].map((stat, i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", stat.color)}>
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
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="call">Calls</SelectItem>
                <SelectItem value="email">Emails</SelectItem>
                <SelectItem value="meeting">Meetings</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Follow-up</DialogTitle>
                <DialogDescription>Add a new task or follow-up reminder</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input placeholder="Enter task title..." />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea placeholder="Add notes..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="call">Call</SelectItem>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="meeting">Meeting</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Due Date</Label>
                    <Input type="datetime-local" />
                  </div>
                </div>
                <Button className="w-full">Create Task</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Task Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Today & Overdue */}
          <div className="space-y-6">
            {/* Overdue */}
            {overdueTasks.length > 0 && (
              <div>
                <h3 className="font-semibold text-danger mb-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Overdue ({overdueTasks.length})
                </h3>
                <div className="space-y-3">
                  {overdueTasks.map(task => (
                    <TaskCard key={task.id} task={task} showDate />
                  ))}
                </div>
              </div>
            )}

            {/* Today */}
            <div>
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Today ({todayTasks.length})
              </h3>
              <div className="space-y-3">
                {todayTasks.length === 0 ? (
                  <div className="bg-card border border-border rounded-lg p-8 text-center">
                    <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3" />
                    <p className="text-muted-foreground">No tasks due today!</p>
                  </div>
                ) : (
                  todayTasks.map(task => (
                    <TaskCard key={task.id} task={task} />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Upcoming & Completed */}
          <div className="space-y-6">
            {/* Upcoming */}
            <div>
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Upcoming ({upcomingTasks.length})
              </h3>
              <div className="space-y-3">
                {upcomingTasks.slice(0, 5).map(task => (
                  <TaskCard key={task.id} task={task} showDate />
                ))}
                {upcomingTasks.length === 0 && (
                  <div className="bg-card border border-border rounded-lg p-6 text-center">
                    <p className="text-muted-foreground">No upcoming tasks</p>
                  </div>
                )}
              </div>
            </div>

            {/* Completed */}
            {completedTasks.length > 0 && (
              <div>
                <h3 className="font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Completed ({completedTasks.length})
                </h3>
                <div className="space-y-3">
                  {completedTasks.slice(0, 3).map(task => (
                    <TaskCard key={task.id} task={task} showDate />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FollowUps;
