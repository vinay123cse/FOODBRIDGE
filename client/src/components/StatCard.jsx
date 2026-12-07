import { Card } from './ui';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

export function StatCard({ label, value, icon: Icon, spark, hint }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>{label}</span>{Icon && <Icon className="h-4 w-4" />}
      </div>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div>
          <p className="font-mono text-3xl font-semibold tracking-tight">{value}</p>
          {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
        </div>
        {spark?.length > 1 && (
          <div className="h-10 w-24" aria-hidden="true">
            <ResponsiveContainer>
              <LineChart data={spark.map((v, i) => ({ i, v }))}>
                <Line type="monotone" dataKey="v" stroke="rgb(var(--brand))" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </Card>
  );
}
