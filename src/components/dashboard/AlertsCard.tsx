import { Alert } from '@/types/crm';
import { AlertTriangle, Clock, FileX, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

interface AlertsCardProps {
  alerts: Alert[];
}

const alertIcons = {
  mou_expiry: FileX,
  payment_overdue: DollarSign,
  sla_breach: Clock,
  followup_missed: AlertTriangle,
};

const severityStyles = {
  warning: 'border-l-warning bg-warning/5',
  danger: 'border-l-danger bg-danger/5',
  info: 'border-l-info bg-info/5',
};

export const AlertsCard = ({ alerts }: AlertsCardProps) => {
  const unreadAlerts = alerts.filter(a => !a.read).slice(0, 5);

  return (
    <div className="kpi-card animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Active Alerts</h3>
        <Badge variant="destructive" className="text-xs">
          {unreadAlerts.length} new
        </Badge>
      </div>
      
      <div className="space-y-3">
        {unreadAlerts.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No active alerts</p>
        ) : (
          unreadAlerts.map((alert) => {
            const Icon = alertIcons[alert.type];
            return (
              <div
                key={alert.id}
                className={cn(
                  "p-3 rounded-lg border-l-4 transition-colors",
                  severityStyles[alert.severity]
                )}
              >
                <div className="flex items-start gap-3">
                  <Icon className={cn(
                    "w-4 h-4 mt-0.5 flex-shrink-0",
                    alert.severity === 'danger' ? 'text-danger' : 'text-warning'
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{alert.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{alert.message}</p>
                    <p className="text-xs text-muted-foreground/70 mt-1">
                      {formatDistanceToNow(alert.createdAt, { addSuffix: true })}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
