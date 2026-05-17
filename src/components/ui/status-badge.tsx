import { cn } from '@/lib/utils';
import { LeadStatus, MOUStatus, JobStatus, InvoiceStatus } from '@/types/crm';

interface StatusBadgeProps {
  status: LeadStatus | MOUStatus | JobStatus | InvoiceStatus | string;
  type: 'lead' | 'mou' | 'job' | 'invoice';
  className?: string;
}

const statusConfig = {
  lead: {
    new: { label: 'New', className: 'bg-info/10 text-info' },
    contacted: { label: 'Contacted', className: 'bg-chart-3/10 text-chart-3' },
    meeting: { label: 'Meeting', className: 'bg-warning/10 text-warning' },
    negotiation: { label: 'Negotiation', className: 'bg-chart-4/10 text-chart-4' },
    closed: { label: 'Closed Won', className: 'bg-success/10 text-success' },
    lost: { label: 'Lost', className: 'bg-danger/10 text-danger' },
  },
  mou: {
    drafted: { label: 'Drafted', className: 'bg-muted text-muted-foreground' },
    sent: { label: 'Sent', className: 'bg-info/10 text-info' },
    signed: { label: 'Signed', className: 'bg-success/10 text-success' },
    expired: { label: 'Expired', className: 'bg-danger/10 text-danger' },
    terminated: { label: 'Terminated', className: 'bg-muted text-muted-foreground' },
  },
  job: {
    open: { label: 'Open', className: 'bg-success/10 text-success' },
    on_hold: { label: 'On Hold', className: 'bg-warning/10 text-warning' },
    closed: { label: 'Closed', className: 'bg-muted text-muted-foreground' },
  },
  invoice: {
    generated: { label: 'Generated', className: 'bg-muted text-muted-foreground' },
    sent: { label: 'Sent', className: 'bg-info/10 text-info' },
    paid: { label: 'Paid', className: 'bg-success/10 text-success' },
    pending: { label: 'Pending', className: 'bg-warning/10 text-warning' },
    overdue: { label: 'Overdue', className: 'bg-danger/10 text-danger' },
  },
};

export const StatusBadge = ({ status, type, className }: StatusBadgeProps) => {
  const typeConfig = statusConfig[type];
  const config = typeConfig ? typeConfig[status as keyof typeof typeConfig] : null;
  
  if (!config) {
    return (
      <span className={cn(
        "status-badge bg-muted text-muted-foreground",
        className
      )}>
        {status}
      </span>
    );
  }

  return (
    <span className={cn(
      "status-badge",
      config.className,
      className
    )}>
      {config.label}
    </span>
  );
};
