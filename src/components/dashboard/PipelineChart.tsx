import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface PipelineData {
  name: string;
  value: number;
  color: string;
}

interface PipelineChartProps {
  data: PipelineData[];
}

export const PipelineChart = ({ data }: PipelineChartProps) => {
  const totalDeals = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="kpi-card animate-fade-in">
      <h3 className="font-semibold text-foreground mb-4">Pipeline Distribution</h3>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
              }}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              formatter={(value) => (
                <span className="text-sm text-muted-foreground">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 text-center">
        <p className="text-2xl font-bold text-foreground">{totalDeals}</p>
        <p className="text-sm text-muted-foreground">Total deals in pipeline</p>
      </div>
    </div>
  );
};
