import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { HandHeart, Truck } from 'lucide-react';
import { Button, Field, Input } from '../../components/ui';
import { useAuth, homeFor } from '../../context/AuthContext';
import { errorMessage, fieldErrors } from '../../lib/api';
import { cn } from '../../lib/utils';

export default function Signup() {
  const { user, register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'donor' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setErrors({});
    try {
      const payload = { ...form }; if (!payload.phone) delete payload.phone;
      const u = await register(payload);
      toast.success('Account created');
      nav(homeFor(u.role), { replace: true });
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally { setLoading(false); }
  };

  return (
    <div className="dot-grid grid min-h-[calc(100vh-4rem)] place-items-center px-4 py-12">
      <form onSubmit={submit} className="hairline w-full max-w-md space-y-4 rounded-2xl bg-card p-7 shadow-xl">
        <div><h1 className="text-2xl font-semibold tracking-tight">Create your account</h1><p className="text-sm text-muted">Free for donors and agents.</p></div>
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="I want to">
          {[['donor', 'Donate food', HandHeart], ['agent', 'Collect food', Truck]].map(([r, l, Icon]) => (
            <button type="button" key={r} role="radio" aria-checked={form.role === r} onClick={() => setForm({ ...form, role: r })}
              className={cn('hairline flex flex-col items-center gap-1 rounded-xl p-4 text-sm transition', form.role === r ? 'border-brand bg-brand/10 font-medium ring-1 ring-brand' : 'hover:bg-subtle')}>
              <Icon className="h-5 w-5" />{l}
            </button>
          ))}
        </div>
        <Field label="Full name" error={errors.name}><Input required value={form.name} onChange={set('name')} autoComplete="name" /></Field>
        <Field label="Email" error={errors.email}><Input type="email" required value={form.email} onChange={set('email')} autoComplete="email" /></Field>
        <Field label="Phone (optional)" error={errors.phone}><Input value={form.phone} onChange={set('phone')} autoComplete="tel" /></Field>
        <Field label="Password" error={errors.password} hint="8+ characters with a letter and a number"><Input type="password" required value={form.password} onChange={set('password')} autoComplete="new-password" /></Field>
        <Button type="submit" loading={loading} className="w-full">Create account</Button>
        <p className="text-center text-sm text-muted">Already have an account? <Link to="/login" className="font-medium text-fg hover:underline">Log in</Link></p>
        <p className="text-center text-xs text-muted">Admin accounts are created by an existing admin.</p>
      </form>
    </div>
  );
}
