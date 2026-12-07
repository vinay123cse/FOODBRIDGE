import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { Button } from '../components/ui';
import { useAuth, homeFor } from '../context/AuthContext';

const links = [['/', 'Home'], ['/about', 'About'], ['/contact', 'Contact']];

export default function PublicLayout() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b bg-bg/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => `rounded-full px-3 py-1.5 text-sm transition hover:bg-subtle ${isActive ? 'font-medium' : 'text-muted'}`}>{label}</NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <Link to={homeFor(user.role)} className="hidden rounded-full bg-brand-gradient px-4 py-1.5 text-sm font-semibold text-brand-fg sm:block">Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="hidden px-3 text-sm text-muted hover:text-fg sm:block">Log in</Link>
                <Link to="/signup" className="hidden rounded-full bg-brand-gradient px-4 py-1.5 text-sm font-semibold text-brand-fg shadow-[0_8px_24px_-8px_rgb(var(--brand)/0.7)] sm:block">Get started</Link>
              </>
            )}
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">{open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}</Button>
          </div>
        </div>
        {open && (
          <div className="space-y-1 border-t px-4 py-3 md:hidden">
            {links.map(([to, label]) => <Link key={to} to={to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-subtle">{label}</Link>)}
            {user ? <Link to={homeFor(user.role)} className="block rounded-lg px-3 py-2 text-sm font-medium">Dashboard</Link> : (
              <><Link to="/login" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm">Log in</Link>
              <Link to="/signup" onClick={() => setOpen(false)} className="block rounded-lg bg-brand-gradient px-3 py-2 text-center text-sm font-semibold text-brand-fg">Get started</Link></>
            )}
          </div>
        )}
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between">
          <div><Logo /><p className="mt-2 text-sm text-muted">Surplus food. Zero waste. Same day.</p></div>
          <nav className="flex gap-5 text-sm text-muted" aria-label="Footer">
            {links.map(([to, label]) => <Link key={to} to={to} className="hover:text-fg">{label}</Link>)}
            <Link to="/login" className="hover:text-fg">Log in</Link>
          </nav>
          <p className="text-xs text-muted">&copy; {new Date().getFullYear()} FoodBridge</p>
        </div>
      </footer>
    </div>
  );
}
