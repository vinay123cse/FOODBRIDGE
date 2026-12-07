import { STATUS } from '../lib/constants';
import { cn } from '../lib/utils';

const tone = {
  pending: 'bg-pending/10 text-pending border-pending/30',
  accepted: 'bg-accepted/10 text-accepted border-accepted/30',
  assigned: 'bg-assigned/10 text-assigned border-assigned/30',
  collected: 'bg-collected/10 text-collected border-collected/30',
  rejected: 'bg-rejected/10 text-rejected border-rejected/30',
  muted: 'bg-subtle text-muted border-border',
};

export function StatusPill({ status }) {
  const s = STATUS[status] || STATUS.pending;
  const Icon = s.icon;
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium', tone[s.color])}>
      <Icon className="h-3 w-3" />{s.label}
    </span>
  );
}
