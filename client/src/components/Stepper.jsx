import { Check } from 'lucide-react';
import { STEPS, STATUS } from '../lib/constants';
import { cn } from '../lib/utils';

export function Stepper({ status }) {
  if (status === 'rejected' || status === 'cancelled') {
    return <p className="rounded-lg bg-subtle px-3 py-2 text-sm text-muted">This donation was {status}.</p>;
  }
  const current = STEPS.indexOf(status);
  return (
    <ol className="flex items-center">
      {STEPS.map((s, i) => {
        const done = i < current || status === 'collected';
        const active = i === current && status !== 'collected';
        return (
          <li key={s} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <span className={cn('grid h-7 w-7 place-items-center rounded-full border text-xs font-semibold transition', done && 'border-transparent bg-brand-gradient text-brand-fg', active && 'border-brand text-brand ring-4 ring-brand/15', !done && !active && 'text-muted')}>
                {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span className={cn('text-xs', (done || active) ? 'font-medium' : 'text-muted')}>{STATUS[s].label}</span>
            </div>
            {i < STEPS.length - 1 && <div className={cn('mx-2 mb-5 h-px flex-1', i < current ? 'bg-brand' : 'bg-border')} />}
          </li>
        );
      })}
    </ol>
  );
}
