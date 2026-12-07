import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, ListChecks, UserCircle, Inbox, Truck, Users, Package, History, PanelLeftClose, PanelLeftOpen, Search, LogOut, Menu } from 'lucide-react';
import { Logo, LogoMark } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { NotificationBell } from '../components/NotificationBell';
import { CommandPalette } from '../components/CommandPalette';
import { Button, Kbd } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { assetUrl } from '../lib/api';
import { cn, initials } from '../lib/utils';

const NAV = {
  donor: [
    { to: '/donor', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/donor/new', label: 'New donation', icon: PlusCircle },
    { to: '/donor/donations', label: 'My donations', icon: ListChecks },
    { to: '/donor/profile', label: 'Profile', icon: UserCircle },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/requests', label: 'Requests', icon: Inbox },
    { to: '/admin/donations', label: 'All donations', icon: Package },
    { to: '/admin/agents', label: 'Agents', icon: Truck },
    { to: '/admin/donors', label: 'Donors', icon: Users },
    { to: '/admin/profile', label: 'Profile', icon: UserCircle },
  ],
  agent: [
    { to: '/agent', label: 'Pickups', icon: Truck, end: true },
    { to: '/agent/history', label: 'History', icon: History },
    { to: '/agent/profile', label: 'Profile', icon: UserCircle },
  ],
};

export function Avatar({ user, size = 32 }) {
  return user?.avatar
    ? <img src={assetUrl(user.avatar)} alt="" className="rounded-full object-cover" style={{ width: size, height: size }} />
    : <span className="grid place-items-center rounded-full bg-brand-gradient font-semibold text-brand-fg" style={{ width: size, height: size, fontSize: size / 2.6 }}>{initials(user?.name)}</span>;
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const items = useMemo(() => NAV[user.role], [user.role]);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sidebar') === '1');
  const [mobile, setMobile] = useState(false);
  const [palette, setPalette] = useState(false);

  useEffect(() => { localStorage.setItem('sidebar', collapsed ? '1' : '0'); }, [collapsed]);
  useEffect(() => {
    const onKey = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((p) => !p); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const sidebar = (compact) => (
    <div className="flex h-full flex-col gap-1 p-3">
      <div className={cn('mb-4 flex h-10 items-center', compact ? 'justify-center' : 'px-2')}>{compact ? <LogoMark /> : <Logo to={`/${user.role}`} />}</div>
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} onClick={() => setMobile(false)} title={compact ? label : undefined}
          className={({ isActive }) => cn('flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition', compact && 'justify-center px-0', isActive ? 'bg-subtle font-medium' : 'text-muted hover:bg-subtle hover:text-fg')}>
          <Icon className="h-4 w-4 shrink-0" />{!compact && label}
        </NavLink>
      ))}
      <div className="mt-auto">
        <button onClick={async () => { await logout(); nav('/'); }} className={cn('flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:bg-subtle hover:text-fg', compact && 'justify-center px-0')}>
          <LogOut className="h-4 w-4" />{!compact && 'Sign out'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <aside className={cn('sticky top-0 hidden h-screen shrink-0 border-r bg-card transition-[width] duration-200 md:block', collapsed ? 'w-[68px]' : 'w-60')}>{sidebar(collapsed)}</aside>
      {mobile && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobile(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 border-r bg-card">{sidebar(false)}</aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-bg/80 px-4 backdrop-blur-xl">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Menu className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" className="hidden md:inline-flex" onClick={() => setCollapsed((c) => !c)} aria-label="Toggle sidebar">
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </Button>
          <button onClick={() => setPalette(true)} className="hairline mx-2 hidden h-9 w-full max-w-xs items-center gap-2 rounded-lg bg-card px-3 text-sm text-muted hover:bg-subtle sm:flex">
            <Search className="h-4 w-4" />Search or jump to...<span className="ml-auto flex gap-1"><Kbd>Ctrl</Kbd><Kbd>K</Kbd></span>
          </button>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="icon" className="sm:hidden" onClick={() => setPalette(true)} aria-label="Search"><Search className="h-4 w-4" /></Button>
            <ThemeToggle /><NotificationBell />
            <NavLink to={`/${user.role}/profile`} className="ml-1 flex items-center gap-2 rounded-full p-0.5 hover:bg-subtle" aria-label="Profile"><Avatar user={user} /></NavLink>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8"><Outlet /></main>
      </div>
      <CommandPalette open={palette} setOpen={setPalette} items={items} />
    </div>
  );
}
