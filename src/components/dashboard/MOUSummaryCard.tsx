import { FileText, FileCheck, FileClock, FileX } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MOUSummaryCardProps {
  drafted: number;
  sent: number;
  signed: number;
  expired: number;
}

export const MOUSummaryCard = ({ drafted, sent, signed, expired }: MOUSummaryCardProps) => {
  const items = [
    { label: 'Drafted', value: drafted, icon: FileText, color: 'text-mou-drafted', bg: 'bg-muted' },
    { label: 'Sent', value: sent, icon: FileClock, color: 'text-info', bg: 'bg-info/10' },
    { label: 'Signed', value: signed, icon: FileCheck, color: 'text-success', bg: 'bg-success/10' },
    { label: 'Expired', value: expired, icon: FileX, color: 'text-danger', bg: 'bg-danger/10' },
  ];

  return (
    <div className="kpi-card animate-fade-in">
      <h3 className="font-semibold text-foreground mb-4">MOU Status Summary</h3>
      <div className="grid grid-cols-2 gap-4">
        {items.map((item) => (
          <div key={item.label} className={cn("p-3 rounded-lg", item.bg)}>
            <div className="flex items-center gap-2 mb-1">
              <item.icon className={cn("w-4 h-4", item.color)} />
              <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
            </div>
            <p className={cn("text-2xl font-bold", item.color)}>{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
