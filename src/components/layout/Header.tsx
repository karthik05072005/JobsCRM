import { Bell, Search, HelpCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect } from 'react';
import { getAlerts, subscribeToTable } from '@/lib/supabase-client';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export const Header = ({ title, subtitle }: HeaderProps) => {
  const { user } = useAuth();
  const [unreadAlertsCount, setUnreadAlertsCount] = useState(0);

  useEffect(() => {
    fetchAlerts();

    // Subscribe to new alerts to keep the bell updated without refresh
    const subscription = subscribeToTable('alerts', (payload) => {
      fetchAlerts();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchAlerts = async () => {
    try {
      const data = await getAlerts();
      setUnreadAlertsCount(data.filter(a => !a.read).length);
    } catch (err) {
      console.error('Error fetching alerts for header:', err);
    }
  };

  return (
    <header className="h-16 border-b border-border bg-card px-6 flex items-center justify-between z-10 relative">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
          <span className="text-primary-foreground font-bold text-lg">JN</span>
        </div>
        <div>
          <h1 className="text-xl font-semibold text-primary">Jobsnexgen</h1>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search clients, leads, jobs..."
            className="pl-10 w-72 bg-muted/50 border-0 focus-visible:ring-1"
          />
        </div>

        {/* Actions */}
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          {unreadAlertsCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-danger text-danger-foreground text-xs rounded-full flex items-center justify-center">
              {unreadAlertsCount > 99 ? '99+' : unreadAlertsCount}
            </span>
          )}
        </Button>

        <Button variant="ghost" size="icon">
          <HelpCircle className="w-5 h-5" />
        </Button>

        {/* User Badge */}
        <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-border">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <span className="text-primary-foreground text-sm font-medium">
              {user?.name?.charAt(0) || 'U'}
            </span>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium">{user?.name || 'User'}</p>
            <Badge variant="secondary" className="text-xs capitalize">{user?.role || 'Guest'}</Badge>
          </div>
        </div>
      </div>
    </header>
  );
};
