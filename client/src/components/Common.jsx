import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Button, Input, Select } from './ui';
import { STATUS_OPTIONS, STATUS } from '../lib/constants';

export const PageHeader = ({ title, subtitle, actions }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div><h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>{subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}</div>
    {actions && <div className="flex gap-2">{actions}</div>}
  </div>
);

export function Pagination({ page, pages, total, onChange }) {
  if (!total) return null;
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-muted">
      <span><span className="font-mono">{total}</span> result{total === 1 ? '' : 's'}</span>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></Button>
        <span className="font-mono">{page} / {pages}</span>
        <Button variant="outline" size="icon" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

export function Filters({ q, setQ, status, setStatus, children }) {
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      <div className="relative min-w-[200px] flex-1">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search food, code or city" className="pl-9" aria-label="Search" />
      </div>
      <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40" aria-label="Filter by status">
        <option value="">All statuses</option>
        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
      </Select>
      {children}
    </div>
  );
}

export const Table = ({ children }) => <div className="hairline overflow-x-auto rounded-xl bg-card"><table className="w-full text-left text-sm">{children}</table></div>;
export const Th = ({ children, className = '' }) => <th className={`whitespace-nowrap border-b bg-subtle/60 px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-muted ${className}`}>{children}</th>;
export const Td = ({ children, className = '' }) => <td className={`border-b px-4 py-3 last:border-b-0 ${className}`}>{children}</td>;
