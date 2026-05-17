import { cn } from '@/lib/utils';

interface PerformanceGaugeProps {
  value: number;
  target: number;
  label: string;
}

export const PerformanceGauge = ({ value, target, label }: PerformanceGaugeProps) => {
  const percentage = Math.min((value / target) * 100, 100);
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getColor = () => {
    if (percentage >= 90) return 'text-success';
    if (percentage >= 70) return 'text-info';
    if (percentage >= 50) return 'text-warning';
    return 'text-danger';
  };

  const getStrokeColor = () => {
    if (percentage >= 90) return 'stroke-success';
    if (percentage >= 70) return 'stroke-info';
    if (percentage >= 50) return 'stroke-warning';
    return 'stroke-danger';
  };

  return (
    <div className="kpi-card animate-fade-in flex flex-col items-center">
      <h3 className="font-semibold text-foreground mb-4">{label}</h3>
      
      <div className="relative w-32 h-32">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="hsl(var(--muted))"
            strokeWidth="8"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            className={getStrokeColor()}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn("text-3xl font-bold", getColor())}>
            {Math.round(percentage)}%
          </span>
          <span className="text-xs text-muted-foreground">of target</span>
        </div>
      </div>

      <div className="mt-4 text-center">
        <p className="text-sm text-muted-foreground">
          ₹{(value / 100000).toFixed(1)}L / ₹{(target / 100000).toFixed(1)}L
        </p>
      </div>
    </div>
  );
};
