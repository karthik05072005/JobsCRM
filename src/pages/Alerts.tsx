import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Alert } from '@/types/crm';
import { getAlerts, markAlertAsRead, markAllAlertsAsRead } from '@/lib/supabase-client';
import {
  AlertTriangle,
  Clock,
  FileX,
  DollarSign,
  Check,
  Trash2,
  Bell,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

const alertIcons: Record<string, any> = {
  mou_expiry: FileX,
  payment_overdue: DollarSign,
  sla_breach: Clock,
  followup_missed: AlertTriangle,
  system: Bell,
};

const severityStyles = {
  warning: 'border-l-warning bg-warning/5',
  danger: 'border-l-danger bg-danger/5',
  info: 'border-l-info bg-info/5',
};

const Alerts = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const data = await getAlerts();
      setAlerts(data);
    } catch (err) {
      console.error("Error fetching alerts:", err);
    } finally {
      setLoading(false);
    }
  };

  const unreadAlerts = alerts.filter(a => !a.read);
  const readAlerts = alerts.filter(a => a.read);

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAlertAsRead(id);
      setAlerts(prev => prev.map(a =>
        a.id === id ? { ...a, read: true } : a
      ));
    } catch (err) {
      console.error("Failed to mark alert as read:", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAlertsAsRead();
      setAlerts(prev => prev.map(a => ({ ...a, read: true })));
    } catch (err) {
      console.error("Failed to mark all alerts as read:", err);
    }
  };

  const deleteAlert = (id: string) => {
    // In a real scenario, you'd call a deleteAlert function from supabase-client
    // Since it's not present there, we remove locally.
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const AlertCard = ({ alert }: { alert: Alert }) => {
    const Icon = alertIcons[alert.type];

    return (
      <div className={cn(
        "p-4 rounded-lg border-l-4 transition-all hover:shadow-md",
        severityStyles[alert.severity],
        !alert.read && "ring-1 ring-border"
      )}>
        <div className="flex items-start gap-4">
          <div className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
            alert.severity === 'danger' ? 'bg-danger/10 text-danger' :
              alert.severity === 'warning' ? 'bg-warning/10 text-warning' :
                'bg-info/10 text-info'
          )}>
            <Icon className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-medium text-foreground">{alert.title}</h4>
                <p className="text-sm text-muted-foreground mt-0.5">{alert.message}</p>
                <p className="text-xs text-muted-foreground/70 mt-2">
                  {formatDistanceToNow(alert.createdAt, { addSuffix: true })}
                </p>
              </div>

              <div className="flex items-center gap-1">
                {!alert.read && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleMarkAsRead(alert.id)}
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-danger"
                  onClick={() => deleteAlert(alert.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout
      title="Alerts & Notifications"
      subtitle="Stay on top of important updates"
    >
      <div className="space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Unread Alerts', value: unreadAlerts.length, color: 'text-danger' },
            { label: 'MOU Alerts', value: alerts.filter(a => a.type === 'mou_expiry').length, color: 'text-warning' },
            { label: 'Payment Alerts', value: alerts.filter(a => a.type === 'payment_overdue').length, color: 'text-info' },
            { label: 'Total Alerts', value: alerts.length, color: 'text-foreground' },
          ].map((stat, i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-4">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Recent Alerts
          </h3>
          {unreadAlerts.length > 0 && (
            <Button variant="outline" size="sm" onClick={handleMarkAllAsRead} disabled={loading}>
              <Check className="w-4 h-4 mr-2" />
              Mark All as Read
            </Button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading alerts...</div>
        ) : (
          <>
            {/* Unread Alerts */}
            {unreadAlerts.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-muted-foreground">Unread ({unreadAlerts.length})</h4>
                {unreadAlerts.map(alert => (
                  <AlertCard key={alert.id} alert={alert} />
                ))}
              </div>
            )}

            {/* Read Alerts */}
            {readAlerts.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-muted-foreground">Earlier ({readAlerts.length})</h4>
                {readAlerts.map(alert => (
                  <AlertCard key={alert.id} alert={alert} />
                ))}
              </div>
            )}

            {alerts.length === 0 && (
              <div className="text-center py-12">
                <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground">No alerts</h3>
                <p className="text-muted-foreground">You're all caught up!</p>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Alerts;
