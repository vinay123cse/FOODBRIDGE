import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, CornerDownLeft, Moon, LogOut } from 'lucide-react';
import { Modal, Kbd } from './ui';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export function CommandPalette({ open, setOpen, items }) {
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const nav = useNavigate();
  const { toggle } = useTheme();
  const { logout } = useAuth();

  const all = useMemo(() => [
    ...items.map((i) => ({ label: `Go to ${i.label}`, icon: i.icon, run: () => nav(i.to) })),
    { label: 'Toggle dark mode', icon: Moon, run: toggle },
    { label: 'Sign out', icon: LogOut, run: async () => { await logout(); nav('/'); } },
  ], [items, nav, toggle, logout]);
  const results = all.filter((a) => a.label.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => { setIdx(0); }, [q, open]);
  useEffect(() => { if (!open) setQ(''); }, [open]);

  const run = (r) => { setOpen(false); r?.run(); };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(i + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
    if (e.key === 'Enter') run(results[idx]);
  };

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Command palette" width="max-w-lg">
      <div className="-mt-2">
        <div className="hairline flex items-center gap-2 rounded-lg px-3">
          <Search className="h-4 w-4 text-muted" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Type a command or page..." className="h-10 flex-1 bg-transparent text-sm outline-none" />
          <Kbd>Esc</Kbd>
        </div>
        <ul className="mt-3 max-h-72 space-y-0.5 overflow-y-auto">
          {results.map((r, i) => (
            <li key={r.label}>
              <button onMouseEnter={() => setIdx(i)} onClick={() => run(r)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm ${i === idx ? 'bg-subtle' : ''}`}>
                <r.icon className="h-4 w-4 text-muted" />{r.label}
                {i === idx && <CornerDownLeft className="ml-auto h-3.5 w-3.5 text-muted" />}
              </button>
            </li>
          ))}
          {!results.length && <li className="px-3 py-6 text-center text-sm text-muted">No results</li>}
        </ul>
      </div>
    </Modal>
  );
}
