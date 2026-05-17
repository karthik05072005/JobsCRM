import { Recruiter } from '@/types/crm';
import { Progress } from '@/components/ui/progress';

interface RecruiterPerformanceProps {
  recruiters: Recruiter[];
}

export const RecruiterPerformance = ({ recruiters }: RecruiterPerformanceProps) => {
  const topRecruiters = [...recruiters]
    .sort((a, b) => b.joinings - a.joinings)
    .slice(0, 4);

  const maxJoinings = Math.max(...topRecruiters.map(r => r.joinings));

  return (
    <div className="kpi-card animate-fade-in">
      <h3 className="font-semibold text-foreground mb-4">Top Recruiters</h3>

      <div className="space-y-4">
        {topRecruiters.map((recruiter, index) => {
          const conversionRate = recruiter.submissions > 0 
            ? ((recruiter.joinings / recruiter.submissions) * 100).toFixed(1)
            : 0;

          return (
            <div key={recruiter.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-xs font-medium text-primary-foreground">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">{recruiter.name}</p>
                    <p className="text-xs text-muted-foreground">{recruiter.activeJobs} active jobs</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-foreground">{recruiter.joinings} joinings</p>
                  <p className="text-xs text-muted-foreground">{conversionRate}% conversion</p>
                </div>
              </div>
              <Progress 
                value={(recruiter.joinings / maxJoinings) * 100} 
                className="h-1.5"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
