import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { MapPin, Phone, Clock, CheckCheck, Camera, Truck } from 'lucide-react';
import { PageHeader } from '../../components/Common';
import { PickupMap } from '../../components/LocationPicker';
import { Button, Card, EmptyState, Modal, Skeleton, Badge } from '../../components/ui';
import { useApi } from '../../lib/hooks';
import { useAuth } from '../../context/AuthContext';
import { api, errorMessage } from '../../lib/api';
import { fmtDate } from '../../lib/utils';

export default function AgentDashboard() {
  const { user, setUser } = useAuth();
  const { data, loading, reload } = useApi('/agent/pickups');
  const [target, setTarget] = useState(null);
  const [proof, setProof] = useState(null);
  const [busy, setBusy] = useState(false);

  const collect = async () => {
    setBusy(true);
    try {
      let body = {};
      if (proof) { body = new FormData(); body.append('proof', proof); } // multipart only when a photo is attached
      await api.post(`/agent/donations/${target._id}/collect`, body);
      toast.success('Marked as collected. Nice work!');
      setTarget(null); setProof(null); reload();
    } catch (e) { toast.error(errorMessage(e)); } finally { setBusy(false); }
  };

  const toggleAvail = async () => {
    try { const { data: r } = await api.patch('/agent/availability', { available: !user.available }); setUser(r.user); }
    catch (e) { toast.error(errorMessage(e)); }
  };

  const today = new Date().toDateString();
  const pickups = data?.pickups || [];
  const todays = pickups.filter((p) => new Date(p.pickupWindow.from).toDateString() === today);

  return (
    <>
      <PageHeader title="Pickups" subtitle={`${pickups.length} assigned · ${todays.length} today`}
        actions={<Button variant={user.available ? 'outline' : 'dark'} onClick={toggleAvail}><span className={`h-2 w-2 rounded-full ${user.available ? 'bg-collected' : 'bg-muted'}`} />{user.available ? 'Available' : 'Away'}</Button>} />

      {loading && !data ? <Skeleton className="h-64" /> : pickups.length === 0 ? (
        <EmptyState icon={Truck} title="No pickups assigned" text="You will be notified when an admin assigns you one." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-5">
          <div className="space-y-3 lg:col-span-3">
            {pickups.map((p) => (
              <Card key={p._id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link to={`/agent/donations/${p._id}`} className="font-semibold hover:underline">{p.foodType}</Link>
                    <p className="font-mono text-xs text-muted">{p.code} · {p.servings} servings</p>
                  </div>
                  <Badge className={p.diet === 'veg' ? 'border-collected/30 text-collected' : 'border-rejected/30 text-rejected'}>{p.diet}</Badge>
                </div>
                <div className="mt-3 space-y-1.5 text-sm">
                  <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted" />{p.address.line}, {p.address.city}</p>
                  <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-muted" /><span className="font-mono text-xs">{fmtDate(p.pickupWindow.from)} - {fmtDate(p.pickupWindow.to)}</span></p>
                  {p.donor?.phone && <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted" /><a className="hover:underline" href={`tel:${p.donor.phone}`}>{p.donor.name} · {p.donor.phone}</a></p>}
                  {p.notes && <p className="rounded-lg bg-subtle px-3 py-2 text-muted">{p.notes}</p>}
                </div>
                <Button className="mt-4 w-full" onClick={() => setTarget(p)}><CheckCheck className="h-4 w-4" />Mark as collected</Button>
              </Card>
            ))}
          </div>
          <div className="lg:col-span-2"><div className="sticky top-20 space-y-2"><h2 className="text-sm font-medium">Route view</h2><PickupMap points={pickups.map((p) => p.address)} height={340} />
            {!pickups.some((p) => p.address.lat != null) && <p className="text-xs text-muted">Donors did not drop pins for these pickups.</p>}</div></div>
        </div>
      )}

      <Modal open={!!target} onClose={() => setTarget(null)} title="Confirm collection">
        <p className="text-sm text-muted">{target?.foodType} · <span className="font-mono">{target?.code}</span></p>
        <label className="hairline mt-4 flex cursor-pointer items-center gap-3 rounded-xl border-dashed p-4 text-sm hover:bg-subtle">
          <Camera className="h-5 w-5 text-muted" />{proof ? proof.name : 'Add a photo as proof (optional)'}
          <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" onChange={(e) => setProof(e.target.files?.[0] || null)} />
        </label>
        <div className="mt-5 flex justify-end gap-2"><Button variant="ghost" onClick={() => setTarget(null)}>Cancel</Button><Button loading={busy} onClick={collect}>Confirm</Button></div>
      </Modal>
    </>
  );
}
