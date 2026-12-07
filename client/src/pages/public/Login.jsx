import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button, Field, Input } from '../../components/ui';
import { useAuth, homeFor } from '../../context/AuthContext';
import { errorMessage } from '../../lib/api';

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const u = await login(form.email, form.password);
      toast.success(`Welcome back, ${u.name.split(' ')[0]}`);
      nav(loc.state?.from?.startsWith(`/${u.role}`) ? loc.state.from : homeFor(u.role), { replace: true });
    } catch (err) { setError(errorMessage(err)); } finally { setLoading(false); }
  };

  return (
    <div className="dot-grid grid min-h-[calc(100vh-4rem)] place-items-center px-4 py-12">
      <form onSubmit={submit} className="hairline w-full max-w-sm space-y-4 rounded-2xl bg-card p-7 shadow-xl">
        <div><h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1><p className="text-sm text-muted">Log in to your FoodBridge account.</p></div>
        {error && <p role="alert" className="rounded-lg bg-rejected/10 px-3 py-2 text-sm text-rejected">{error}</p>}
        <Field label="Email"><Input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="Password"><Input type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
        <Button type="submit" loading={loading} className="w-full">Log in</Button>
        <p className="text-center text-sm text-muted">New here? <Link to="/signup" className="font-medium text-fg underline-offset-4 hover:underline">Create an account</Link></p>
      </form>
    </div>
  );
}
