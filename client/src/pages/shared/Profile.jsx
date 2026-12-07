import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Camera } from 'lucide-react';
import { PageHeader } from '../../components/Common';
import { Avatar } from '../../layouts/DashboardLayout';
import { Button, Card, Field, Input } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { api, errorMessage, fieldErrors } from '../../lib/api';

export default function Profile() {
  const { user, setUser } = useAuth();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', address: user.address || '', city: user.city || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState('');

  const saveProfile = async (e) => {
    e.preventDefault(); setBusy('profile'); setErrors({});
    try { const { data } = await api.patch('/profile', form); setUser(data.user); toast.success('Profile updated'); }
    catch (err) { setErrors(fieldErrors(err)); toast.error(errorMessage(err)); } finally { setBusy(''); }
  };

  const savePw = async (e) => {
    e.preventDefault(); setBusy('pw');
    try { await api.post('/auth/change-password', pw); toast.success('Password changed'); setPw({ currentPassword: '', newPassword: '' }); }
    catch (err) { toast.error(Object.values(fieldErrors(err))[0]?.[0] || errorMessage(err)); } finally { setBusy(''); }
  };

  const upload = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const fd = new FormData(); fd.append('avatar', file);
    setBusy('avatar');
    try { const { data } = await api.post('/profile/avatar', fd); setUser(data.user); toast.success('Avatar updated'); }
    catch (err) { toast.error(errorMessage(err)); } finally { setBusy(''); e.target.value = ''; }
  };

  return (
    <>
      <PageHeader title="Profile" subtitle={`${user.email} · ${user.role}`} />
      <div className="grid max-w-4xl gap-4 md:grid-cols-2">
        <Card className="p-6">
          <div className="mb-5 flex items-center gap-4">
            <div className="relative">
              <Avatar user={user} size={64} />
              <button onClick={() => fileRef.current?.click()} aria-label="Change avatar" className="hairline absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full bg-card hover:bg-subtle"><Camera className="h-3.5 w-3.5" /></button>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={upload} disabled={busy === 'avatar'} />
            </div>
            <div><p className="font-semibold">{user.name}</p><p className="text-sm capitalize text-muted">{user.role}</p></div>
          </div>
          <form onSubmit={saveProfile} className="space-y-4">
            <Field label="Name" error={errors.name}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
            <Field label="Phone" error={errors.phone}><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Address" error={errors.address}><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
            <Field label="City" error={errors.city}><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
            <Button type="submit" loading={busy === 'profile'}>Save changes</Button>
          </form>
        </Card>
        <Card className="h-fit p-6">
          <h2 className="mb-4 font-semibold">Change password</h2>
          <form onSubmit={savePw} className="space-y-4">
            <Field label="Current password"><Input type="password" autoComplete="current-password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
            <Field label="New password" hint="8+ characters with a letter and a number"><Input type="password" autoComplete="new-password" required value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
            <Button type="submit" variant="dark" loading={busy === 'pw'}>Update password</Button>
          </form>
        </Card>
      </div>
    </>
  );
}
