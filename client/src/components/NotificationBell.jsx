import { useEffect, useRef, useState, useCallback } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { Button } from './ui';
import { fmtDate } from '../lib/utils';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ items: [], unread: 0 });
  const ref = useRef(null);
  const nav = useNavigate();

  const load = useCallback(() => api.get('/notifications').then((r) => setData(r.data)).catch(() => {}), []);
  useEffect(() => {
    load();
    const t = setInterval(load, 30000); // light polling keeps it simple; swap for SSE/WebSocket later
    return () => clearInterval(t);
  }, [load]);
  useEffect(() => {
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const click = async (n) => {
    if (!n.read) await api.post(`/notifications/${n._id}/read`).catch(() => {});
    setOpen(false);
    load();
    if (n.link) nav(n.link);
  };

  return (
    <div className="relative" ref={ref}>
      <Button variant="ghost" size="icon" onClick={() => setOpen((o) => !o)} aria-label={`Notifications, ${data.unread} unread`} className="relative">
        <Bell className="h-4 w-4" />
        {data.unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rejected ring-2 ring-bg" />}
      </Button>
      {open && (
        <div className="hairline absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-xl bg-card shadow-2xl">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <span className="text-sm font-semibold">Notifications</span>
            <button className="flex items-center gap-1 text-xs text-muted hover:text-fg" onClick={async () => { await api.post('/notifications/read-all'); load(); }}>
              <CheckCheck className="h-3.5 w-3.5" />Mark all read
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {data.items.length === 0 && <p className="px-4 py-8 text-center text-sm text-muted">You are all caught up.</p>}
            {data.items.map((n) => (
              <button key={n._id} onClick={() => click(n)} className="flex w-full gap-3 border-b px-4 py-3 text-left last:border-0 hover:bg-subtle">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-brand'}`} />
                <span>
                  <span className="block text-sm font-medium">{n.title}</span>
                  <span className="block text-xs text-muted">{n.message}</span>
                  <span className="mt-1 block font-mono text-[10px] text-muted">{fmtDate(n.createdAt)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
