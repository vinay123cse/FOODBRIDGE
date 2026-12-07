import { Link } from 'react-router-dom';
import { Package, Clock, CheckCircle2, PackageCheck, Plus, Utensils, Inbox } from 'lucide-react';
import { motion } from 'framer-motion';
import { PageHeader } from '../../components/Common';
import { StatCard } from '../../components/StatCard';
import { StatusPill } from '../../components/StatusPill';
import { Button, Card, EmptyState, Skeleton } from '../../components/ui';
import { useApi } from '../../lib/hooks';
import { useAuth } from '../../context/AuthContext';
import { fmtDate } from '../../lib/utils';

export default function DonorDashboard() {
  const { user } = useAuth();
  const stats = useApi('/donations/mine/stats');
  const recent = useApi('/donations/mine', { limit: 5 });
  const s = stats.data?.stats;

  return (
    <>
      <PageHeader title={`Hi, ${user.name.split(' ')[0]}`} subtitle="Here is how your donations are doing."
        actions={<Link to="/donor/new"><Button><Plus className="h-4 w-4" />New donation</Button></Link>} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.loading ? [...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />) : (
          <>
            <StatCard label="Total donations" value={s.total} icon={Package} />
            <StatCard label="Pending" value={s.pending} icon={Clock} />
            <StatCard label="Accepted" value={s.accepted} icon={CheckCircle2} />
            <StatCard label="Collected" value={s.collected} icon={PackageCheck} />
          </>
        )}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Recent donations</h2><Link to="/donor/donations" className="text-sm text-muted hover:text-fg">View all</Link></div>
          {recent.loading ? <Skeleton className="h-40" /> : recent.data.items.length === 0 ? (
            <EmptyState icon={Inbox} title="No donations yet" text="Your first donation takes about a minute." action={<Link to="/donor/new"><Button size="sm">Donate food</Button></Link>} />
          ) : (
            <ul className="space-y-1">
              {recent.data.items.map((d, i) => (
                <motion.li key={d._id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <Link to={`/donor/donations/${d._id}`} className="flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-subtle">
                    <div><p className="text-sm font-medium">{d.foodType} <span className="font-mono text-xs text-muted">· {d.servings} servings</span></p><p className="text-xs text-muted"><span className="font-mono">{d.code}</span> · {fmtDate(d.createdAt)}</p></div>
                    <StatusPill status={d.status} />
                  </Link>
                </motion.li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="relative overflow-hidden p-6">
          <div className="glow absolute -right-10 -top-10 h-40 w-40" />
          <Utensils className="h-5 w-5 text-brand" />
          <h2 className="mt-3 font-semibold">Your impact</h2>
          <p className="mt-4 font-mono text-5xl font-semibold tracking-tight">{s?.mealsDelivered ?? '-'}</p>
          <p className="text-sm text-muted">meals delivered to people who needed them.</p>
        </Card>
      </div>
    </>
  );
}
