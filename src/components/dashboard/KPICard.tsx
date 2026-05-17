import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'accent' | 'warning' | 'danger' | 'success';
  className?: string;
}

const variantStyles = {
  default: 'bg-card',
  accent: 'bg-accent/10 border-accent/20',
  warning: 'bg-warning/5 border-warning/20',
  danger: 'bg-danger/5 border-danger/20',
  success: 'bg-success/5 border-success/20',
};

const iconVariantStyles = {
  default: 'bg-muted text-muted-foreground',
  accent: 'bg-accent/20 text-accent',
  warning: 'bg-warning/20 text-warning',
  danger: 'bg-danger/20 text-danger',
  success: 'bg-success/20 text-success',
};

export const KPICard = ({ title, value, subtitle, icon, trend, variant = 'default', className }: KPICardProps) => {
  return (
    <div className={cn(
      "kpi-card animate-fade-in",
      variantStyles[variant],
      className
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="kpi-label mb-1">{title}</p>
          <p className="kpi-value">{value}</p>
          {subtitle && (
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          )}
          {trend && (
            <div className={cn(
              "mt-2 flex items-center gap-1",
              trend.isPositive ? "kpi-trend-up" : "kpi-trend-down"
            )}>
              {trend.isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              <span>{Math.abs(trend.value)}% from last month</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center",
            iconVariantStyles[variant]
          )}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};
