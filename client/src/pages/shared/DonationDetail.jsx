import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, MapPin, Phone, User as UserIcon, CalendarClock, Leaf, Drumstick } from 'lucide-react';
import { PickupMap } from '../../components/LocationPicker';
import { Stepper } from '../../components/Stepper';
import { Timeline } from '../../components/Timeline';
import { StatusPill } from '../../components/StatusPill';
import { Button, Card, Modal, Skeleton, EmptyState } from '../../components/ui';
import { useApi } from '../../lib/hooks';
import { useAuth } from '../../context/AuthContext';
import { api, assetUrl, errorMessage } from '../../lib/api';
import { fmtDate } from '../../lib/utils';
import { SearchX } from 'lucide-react';

const Row = ({ icon: Icon, label, children }) => (
  <div className="flex gap-3 py-2.5 text-sm"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted" /><div><p className="text-xs text-muted">{label}</p><div>{children}</div></div></div>
);

export default function DonationDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi(`/donations/${id}`);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const back = user.role === 'donor' ? '/donor/donations' : user.role === 'admin' ? '/admin/donations' : '/agent';

  if (loading && !data) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-40" /><Skeleton className="h-64" /></div>;
  if (error) return <EmptyState icon={SearchX} title="Donation not found" text="It may have been removed, or you may not have access." action={<Link to={back}><Button size="sm" variant="outline">Go back</Button></Link>} />;

  const d = data.donation;
  const cancel = async () => {
    setBusy(true);
    try { await api.post(`/donations/${id}/cancel`); toast.success('Donation cancelled'); setConfirm(false); reload(); }
    catch (e) { toast.error(errorMessage(e)); } finally { setBusy(false); }
  };

  return (
    <>
      <Link to={back} className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg"><ArrowLeft className="h-4 w-4" />Back</Link>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-muted">{d.code}</p>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{d.foodType}</h1>
        </div>
        <div className="flex items-center gap-3">
          <StatusPill status={d.status} />
          {user.role === 'donor' && d.status === 'pending' && <Button variant="outline" size="sm" onClick={() => setConfirm(true)}>Cancel donation</Button>}
        </div>
      </div>

      <Card className="mb-4 p-6"><Stepper status={d.status} />
        {d.status === 'rejected' && d.rejectionReason && <p className="mt-4 rounded-lg bg-rejected/10 px-3 py-2 text-sm text-rejected">Reason: {d.rejectionReason}</p>}
      </Card>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-3">
          {d.photo && <img src={assetUrl(d.photo)} alt={d.foodType} className="mb-4 h-48 w-full rounded-xl object-cover" />}
          <div className="divide-y">
            <Row icon={d.diet === 'veg' ? Leaf : Drumstick} label="Servings & diet"><span className="font-mono">{d.servings}</span> · {d.diet === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}{d.packaging && ` · ${d.packaging}`}</Row>
            <Row icon={CalendarClock} label="Pickup window"><span className="font-mono text-xs">{fmtDate(d.pickupWindow.from)} - {fmtDate(d.pickupWindow.to)}</span></Row>
            <Row icon={MapPin} label="Pickup address">{d.address.line}, {d.address.city}</Row>
            {user.role !== 'donor' && d.donor && <Row icon={UserIcon} label="Donor">{d.donor.name}{d.donor.phone && <span className="ml-2 inline-flex items-center gap-1 text-muted"><Phone className="h-3 w-3" />{d.donor.phone}</span>}</Row>}
            {d.agent && <Row icon={UserIcon} label="Agent">{d.agent.name}{d.agent.phone && <span className="ml-2 text-muted">{d.agent.phone}</span>}</Row>}
            {d.notes && <Row icon={UserIcon} label="Notes">{d.notes}</Row>}
          </div>
          {d.proofPhoto && <div className="mt-4"><p className="mb-1 text-xs text-muted">Collection proof</p><img src={assetUrl(d.proofPhoto)} alt="Proof of collection" className="h-40 rounded-xl object-cover" /></div>}
          {d.address.lat != null && <div className="mt-4"><PickupMap points={[d.address]} height={200} /></div>}
        </Card>
        <Card className="p-6 lg:col-span-2"><h2 className="mb-4 font-semibold">History</h2><Timeline history={d.history} /></Card>
      </div>

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Cancel this donation?">
        <p className="text-sm text-muted">This cannot be undone. You can always create a new donation.</p>
        <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setConfirm(false)}>Keep it</Button><Button variant="danger" loading={busy} onClick={cancel}>Cancel donation</Button></div>
      </Modal>
    </>
  );
}
