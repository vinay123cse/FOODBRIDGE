import { STATUS } from '../lib/constants';
import { fmtDate } from '../lib/utils';

export function Timeline({ history = [] }) {
  return (
    <ol className="relative space-y-5 border-l pl-6">
      {[...history].reverse().map((h, i) => {
        const Icon = STATUS[h.status]?.icon;
        return (
          <li key={i} className="relative">
            <span className="hairline absolute -left-[37px] grid h-6 w-6 place-items-center rounded-full bg-card">{Icon && <Icon className="h-3 w-3" />}</span>
            <p className="text-sm font-medium capitalize">{h.status}</p>
            <p className="text-xs text-muted">{h.actorName || 'System'}{h.actorRole && ` (${h.actorRole})`} · <span className="font-mono">{fmtDate(h.at)}</span></p>
            {h.note && <p className="mt-1 text-sm text-muted">{h.note}</p>}
          </li>
        );
      })}
    </ol>
  );
}
