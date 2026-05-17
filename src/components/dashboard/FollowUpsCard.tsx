import { FollowUp } from '@/types/crm';
import { Phone, Mail, Users, MoreHorizontal, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { format } from 'date-fns';

interface FollowUpsCardProps {
  followUps: FollowUp[];
}

const typeIcons = {
  call: Phone,
  email: Mail,
  meeting: Users,
  other: MoreHorizontal,
};

const typeColors = {
  call: 'text-info bg-info/10',
  email: 'text-chart-3 bg-chart-3/10',
  meeting: 'text-success bg-success/10',
  other: 'text-muted-foreground bg-muted',
};

export const FollowUpsCard = ({ followUps }: FollowUpsCardProps) => {
  const todayFollowUps = followUps.filter(f => !f.completed).slice(0, 5);

  return (
    <div className="kpi-card animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Today's Follow-ups</h3>
        <Button variant="ghost" size="sm" className="text-xs">
          View All
        </Button>
      </div>

      <div className="space-y-3">
        {todayFollowUps.length === 0 ? (
          <div className="text-center py-6">
            <CheckCircle2 className="w-10 h-10 text-success mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">All caught up!</p>
          </div>
        ) : (
          todayFollowUps.map((followUp) => {
            const Icon = typeIcons[followUp.type];
            return (
              <div
                key={followUp.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <Checkbox id={followUp.id} className="mt-1" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn("p-1 rounded", typeColors[followUp.type])}>
                      <Icon className="w-3 h-3" />
                    </span>
                    <span className="text-sm font-medium text-foreground truncate">
                      {followUp.title}
                    </span>
                  </div>
                  {followUp.description && (
                    <p className="text-xs text-muted-foreground line-clamp-1">{followUp.description}</p>
                  )}
                  <p className="text-xs text-muted-foreground/70 mt-1">
                    Due: {format(followUp.dueDate, 'h:mm a')}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
