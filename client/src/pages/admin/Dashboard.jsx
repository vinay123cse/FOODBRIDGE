import { Package, Clock, PackageCheck, Utensils, Users, Truck } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { PageHeader } from '../../components/Common';
import { StatCard } from '../../components/StatCard';
import { Card, Skeleton } from '../../components/ui';
import { useApi } from '../../lib/hooks';

const COLORS = { pending: '#F59E0B', accepted: '#3B82F6', assigned: '#8B5CF6', collected: '#16A34A', rejected: '#EF4444', cancelled: '#9CA3AF' };
const tip = { contentStyle: { background: 'rgb(var(--card))', border: '1px solid rgb(var(--border))', borderRadius: 12, fontSize: 12 } };

export default function AdminDashboard() {
  const { data, loading } = useApi('/admin/stats');
  if (loading && !data) return <div className="grid gap-4 sm:grid-cols-3">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;
  const { kpis, overTime, statusBreakdown, topDonors, workload } = data;
  const spark = overTime.map((d) => d.donations);

  return (
    <>
      <PageHeader title="Overview" subtitle="Last 30 days at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total donations" value={kpis.totalDonations} icon={Package} spark={spark} />
        <StatCard label="Pending review" value={kpis.pending} icon={Clock} />
        <StatCard label="Collected" value={kpis.collected} icon={PackageCheck} />
        <StatCard label="Meals saved" value={kpis.mealsSaved.toLocaleString()} icon={Utensils} spark={overTime.map((d) => d.servings)} />
        <StatCard label="Donors" value={kpis.donors} icon={Users} />
        <StatCard label="Agents" value={kpis.agents} icon={Truck} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 font-semibold">Donations over time</h2>
          <div className="h-64">
            {overTime.length ? (
              <ResponsiveContainer>
                <AreaChart data={overTime}>
                  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#19E58B" stopOpacity={0.45} /><stop offset="100%" stopColor="#19E58B" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} tick={{ fontSize: 11 }} stroke="rgb(var(--muted))" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="rgb(var(--muted))" width={28} />
                  <Tooltip {...tip} />
                  <Area type="monotone" dataKey="donations" stroke="#19E58B" strokeWidth={2} fill="url(#g)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : <p className="grid h-full place-items-center text-sm text-muted">No data yet</p>}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold">Status breakdown</h2>
          <div className="h-48">
            <ResponsiveContainer>
              <PieChart><Pie data={statusBreakdown} dataKey="count" nameKey="status" innerRadius={48} outerRadius={72} paddingAngle={3} stroke="none">
                {statusBreakdown.map((s) => <Cell key={s.status} fill={COLORS[s.status]} />)}</Pie><Tooltip {...tip} /></PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-1 text-xs">{statusBreakdown.map((s) => <li key={s.status} className="flex items-center gap-1.5 capitalize"><span className="h-2 w-2 rounded-full" style={{ background: COLORS[s.status] }} />{s.status} <span className="ml-auto font-mono text-muted">{s.count}</span></li>)}</ul>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Top donors</h2>
          {topDonors.length === 0 ? <p className="text-sm text-muted">No donors yet.</p> : (
            <ol className="space-y-2">{topDonors.map((d, i) => (
              <li key={d._id} className="flex items-center gap-3 text-sm"><span className="w-5 font-mono text-muted">{i + 1}</span><span className="flex-1">{d.name}</span><span className="font-mono text-muted">{d.servings} servings</span></li>
            ))}</ol>
          )}
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Agent workload</h2>
          {workload.length === 0 ? <p className="text-sm text-muted">No open pickups.</p> : (
            <ul className="space-y-3">{workload.map((w) => (
              <li key={w._id} className="text-sm"><div className="mb-1 flex justify-between"><span>{w.name}</span><span className="font-mono text-muted">{w.open} open</span></div>
                <div className="h-1.5 rounded-full bg-subtle"><div className="h-full rounded-full bg-brand-gradient" style={{ width: `${Math.min(100, w.open * 25)}%` }} /></div></li>
            ))}</ul>
          )}
        </Card>
      </div>
    </>
  );
}
