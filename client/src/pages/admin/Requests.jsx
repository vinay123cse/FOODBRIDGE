import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Check, X, UserPlus, Inbox } from 'lucide-react';
import { PageHeader, Pagination, Table, Th, Td } from '../../components/Common';
import { StatusPill } from '../../components/StatusPill';
import { Button, EmptyState, Modal, Select, Skeleton, Textarea, Field, Badge } from '../../components/ui';
import { useApi } from '../../lib/hooks';
import { api, errorMessage } from '../../lib/api';
import { fmtDate } from '../../lib/utils';

const TABS = [['pending', 'Pending'], ['accepted', 'Needs agent'], ['assigned', 'Assigned']];

export default function Requests() {
  const [tab, setTab] = useState('pending');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [reject, setReject] = useState(null); // { ids: [] }
  const [reason, setReason] = useState('');
  const [assign, setAssign] = useState(null); // donation
  const [agentId, setAgentId] = useState('');
  const [busy, setBusy] = useState(false);

  const list = useApi('/admin/donations', { status: tab, page, limit: 10 });
  const agents = useApi('/admin/agents');
  useEffect(() => { setPage(1); setSelected([]); }, [tab]);

  const run = async (fn, okMsg) => {
    setBusy(true);
    try { await fn(); toast.success(okMsg); setSelected([]); await list.reload(); }
    catch (e) { toast.error(errorMessage(e)); } finally { setBusy(false); }
  };

  // optimistic UI is applied on the list by reloading right after the (fast) call; the server is the source of truth
  const accept = (id) => run(() => api.post(`/admin/donations/${id}/accept`), 'Donation accepted');
  const doReject = () => run(async () => {
    if (reject.ids.length === 1) await api.post(`/admin/donations/${reject.ids[0]}/reject`, { reason });
    else await api.post('/admin/donations/bulk', { ids: reject.ids, action: 'reject', reason });
    setReject(null); setReason('');
  }, 'Rejected');
  const bulkAccept = () => run(async () => { const { data } = await api.post('/admin/donations/bulk', { ids: selected, action: 'accept' }); if (data.failed) toast.warning(`${data.failed} could not be accepted`); }, 'Bulk accept done');
  const doAssign = () => run(async () => { await api.post(`/admin/donations/${assign._id}/assign`, { agentId }); setAssign(null); setAgentId(''); }, 'Agent assigned');

  const items = list.data?.items || [];
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const allOn = items.length > 0 && selected.length === items.length;

  return (
    <>
      <PageHeader title="Requests" subtitle="Review, accept and dispatch." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="hairline flex rounded-lg bg-card p-1" role="tablist">
          {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-md px-3 py-1.5 text-sm ${tab === k ? 'bg-fg text-bg' : 'text-muted hover:text-fg'}`}>{l}</button>)}
        </div>
        {tab === 'pending' && selected.length > 0 && (
          <div className="ml-auto flex items-center gap-2"><Badge className="bg-subtle">{selected.length} selected</Badge>
            <Button size="sm" onClick={bulkAccept} loading={busy}><Check className="h-4 w-4" />Accept</Button>
            <Button size="sm" variant="outline" onClick={() => setReject({ ids: selected })}><X className="h-4 w-4" />Reject</Button></div>
        )}
      </div>

      {list.loading && !list.data ? <Skeleton className="h-64" /> : items.length === 0 ? (
        <EmptyState icon={Inbox} title="Queue is clear" text="Nothing waiting in this tab." />
      ) : (
        <>
          <Table>
            <thead><tr>{tab === 'pending' && <Th><input type="checkbox" aria-label="Select all" checked={allOn} onChange={() => setSelected(allOn ? [] : items.map((d) => d._id))} /></Th>}
              <Th>Code</Th><Th>Food</Th><Th>Donor</Th><Th>City</Th><Th>Window</Th><Th>Status</Th><Th className="text-right">Actions</Th></tr></thead>
            <tbody>
              {items.map((d) => (
                <tr key={d._id} className="hover:bg-subtle/50">
                  {tab === 'pending' && <Td><input type="checkbox" aria-label={`Select ${d.code}`} checked={selected.includes(d._id)} onChange={() => toggle(d._id)} /></Td>}
                  <Td className="font-mono text-xs"><Link className="hover:underline" to={`/admin/donations/${d._id}`}>{d.code}</Link></Td>
                  <Td>{d.foodType} <span className="font-mono text-xs text-muted">x{d.servings}</span></Td>
                  <Td>{d.donor?.name}</Td><Td>{d.address.city}</Td>
                  <Td className="font-mono text-xs text-muted">{fmtDate(d.pickupWindow.from)}</Td>
                  <Td><StatusPill status={d.status} /></Td>
                  <Td className="text-right">
                    {d.status === 'pending' && <div className="flex justify-end gap-1.5"><Button size="sm" onClick={() => accept(d._id)} disabled={busy}>Accept</Button><Button size="sm" variant="outline" onClick={() => setReject({ ids: [d._id] })}>Reject</Button></div>}
                    {d.status === 'accepted' && <Button size="sm" variant="dark" onClick={() => setAssign(d)}><UserPlus className="h-4 w-4" />Assign</Button>}
                    {d.status === 'assigned' && <span className="text-xs text-muted">{d.agent?.name}</span>}
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination page={list.data.page} pages={list.data.pages} total={list.data.total} onChange={setPage} />
        </>
      )}

      <Modal open={!!reject} onClose={() => setReject(null)} title={`Reject ${reject?.ids.length > 1 ? `${reject.ids.length} requests` : 'request'}`}>
        <Field label="Reason (shared with the donor)"><Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Outside our service area" /></Field>
        <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setReject(null)}>Cancel</Button><Button variant="danger" loading={busy} disabled={reason.trim().length < 3} onClick={doReject}>Reject</Button></div>
      </Modal>

      <Modal open={!!assign} onClose={() => setAssign(null)} side="right" title="Assign an agent">
        {assign && <p className="mb-4 text-sm text-muted"><span className="font-mono">{assign.code}</span> · {assign.foodType} in {assign.address.city}</p>}
        <ul className="space-y-2">
          {(agents.data?.agents || []).filter((a) => a.isActive).map((a) => (
            <li key={a._id}>
              <label className={`hairline flex cursor-pointer items-center gap-3 rounded-xl p-3 ${agentId === a._id ? 'border-brand ring-1 ring-brand' : 'hover:bg-subtle'}`}>
                <input type="radio" name="agent" className="sr-only" checked={agentId === a._id} onChange={() => setAgentId(a._id)} />
                <div className="flex-1"><p className="text-sm font-medium">{a.name}</p><p className="text-xs text-muted">{a.city || 'No city'} · {a.phone || 'No phone'}</p></div>
                <div className="text-right text-xs"><p className={a.available ? 'text-collected' : 'text-muted'}>{a.available ? 'Available' : 'Unavailable'}</p><p className="font-mono text-muted">{a.openPickups} open</p></div>
              </label>
            </li>
          ))}
        </ul>
        <Button className="mt-5 w-full" disabled={!agentId} loading={busy} onClick={doAssign}>Assign agent</Button>
      </Modal>
    </>
  );
}
