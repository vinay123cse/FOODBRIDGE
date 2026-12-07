import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Truck } from 'lucide-react';
import { PageHeader, Table, Th, Td } from '../../components/Common';
import { Button, EmptyState, Field, Input, Modal, Skeleton, Badge } from '../../components/ui';
import { useApi } from '../../lib/hooks';
import { api, errorMessage, fieldErrors } from '../../lib/api';

export default function Agents() {
  const { data, loading, reload } = useApi('/admin/agents');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'agent', phone: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const create = async (e) => {
    e.preventDefault(); setBusy(true); setErrors({});
    try { const body = { ...form }; if (!body.phone) delete body.phone; await api.post('/admin/users', body); toast.success('Account created'); setOpen(false); reload(); }
    catch (err) { setErrors(fieldErrors(err)); toast.error(errorMessage(err)); } finally { setBusy(false); }
  };
  const setActive = async (a) => {
    try { await api.patch(`/admin/users/${a._id}/active`, { isActive: !a.isActive }); reload(); } catch (e) { toast.error(errorMessage(e)); }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <PageHeader title="Agents" subtitle="Your pickup team." actions={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" />Add user</Button>} />
      {loading && !data ? <Skeleton className="h-48" /> : data.agents.length === 0 ? <EmptyState icon={Truck} title="No agents yet" /> : (
        <Table>
          <thead><tr><Th>Name</Th><Th>City</Th><Th>Phone</Th><Th>Open</Th><Th>Collected</Th><Th>Availability</Th><Th className="text-right">Account</Th></tr></thead>
          <tbody>{data.agents.map((a) => (
            <tr key={a._id}>
              <Td><p className="font-medium">{a.name}</p><p className="text-xs text-muted">{a.email}</p></Td>
              <Td>{a.city || '-'}</Td><Td className="font-mono text-xs">{a.phone || '-'}</Td>
              <Td className="font-mono">{a.openPickups}</Td><Td className="font-mono">{a.collected}</Td>
              <Td><Badge className={a.available ? 'border-collected/30 bg-collected/10 text-collected' : 'bg-subtle text-muted'}>{a.available ? 'Available' : 'Away'}</Badge></Td>
              <Td className="text-right"><Button size="sm" variant="outline" onClick={() => setActive(a)}>{a.isActive ? 'Deactivate' : 'Activate'}</Button></Td>
            </tr>))}
          </tbody>
        </Table>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="Add admin or agent">
        <form onSubmit={create} className="space-y-3">
          <Field label="Role"><select className="hairline h-10 w-full rounded-lg bg-card px-3 text-sm" value={form.role} onChange={set('role')}><option value="agent">Agent</option><option value="admin">Admin</option></select></Field>
          <Field label="Name" error={errors.name}><Input required value={form.name} onChange={set('name')} /></Field>
          <Field label="Email" error={errors.email}><Input type="email" required value={form.email} onChange={set('email')} /></Field>
          <Field label="Phone" error={errors.phone}><Input value={form.phone} onChange={set('phone')} /></Field>
          <Field label="Temporary password" error={errors.password}><Input type="password" required value={form.password} onChange={set('password')} /></Field>
          <Button type="submit" loading={busy} className="w-full">Create account</Button>
        </form>
      </Modal>
    </>
  );
}
