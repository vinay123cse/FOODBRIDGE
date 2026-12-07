import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, ImagePlus, Check } from 'lucide-react';
import { PageHeader } from '../../components/Common';
import { LocationPicker } from '../../components/LocationPicker';
import { Button, Card, Field, Input, Select, Textarea } from '../../components/ui';
import { api, errorMessage, fieldErrors } from '../../lib/api';
import { toLocalInput, cn } from '../../lib/utils';

const STEPS = ['Food', 'Pickup', 'Photo & notes'];

export default function NewDonation() {
  const nav = useNavigate();
  const now = new Date();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [photo, setPhoto] = useState(null);
  const [form, setForm] = useState({
    foodType: '', servings: 10, diet: 'veg', packaging: '', preparedAt: toLocalInput(now), expiryAt: '',
    addressLine: '', city: '', pin: null,
    pickupFrom: toLocalInput(new Date(now.getTime() + 3600e3)), pickupTo: toLocalInput(new Date(now.getTime() + 3 * 3600e3)), notes: '',
  });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validateStep = () => {
    const e = {};
    if (step === 0) {
      if (form.foodType.trim().length < 2) e.foodType = 'What are you donating?';
      if (!(form.servings >= 1)) e.servings = 'At least 1 serving';
    }
    if (step === 1) {
      if (form.addressLine.trim().length < 3) e.addressLine = 'Enter the pickup address';
      if (!form.city.trim()) e.city = 'Enter the city';
      if (new Date(form.pickupTo) <= new Date(form.pickupFrom)) e.pickupTo = 'End must be after start';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => validateStep() && setStep((s) => s + 1);

  const onPhoto = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) return toast.error('Image must be 5 MB or smaller');
    setPhoto({ file: f, url: URL.createObjectURL(f) });
  };

  const submit = async () => {
    setLoading(true); setErrors({});
    const fd = new FormData();
    const iso = (v) => (v ? new Date(v).toISOString() : '');
    const fields = {
      foodType: form.foodType, servings: form.servings, diet: form.diet, packaging: form.packaging,
      preparedAt: iso(form.preparedAt), expiryAt: iso(form.expiryAt), addressLine: form.addressLine, city: form.city,
      lat: form.pin?.lat ?? '', lng: form.pin?.lng ?? '', pickupFrom: iso(form.pickupFrom), pickupTo: iso(form.pickupTo), notes: form.notes,
    };
    Object.entries(fields).forEach(([k, v]) => v !== '' && v != null && fd.append(k, v));
    if (photo) fd.append('photo', photo.file);
    try {
      const { data } = await api.post('/donations', fd);
      toast.success('Donation submitted');
      nav(`/donor/donations/${data.donation._id}`);
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally { setLoading(false); }
  };

  return (
    <>
      <PageHeader title="New donation" subtitle="Takes about a minute." />
      <ol className="mb-6 flex items-center gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-2 text-sm">
            <span className={cn('grid h-6 w-6 place-items-center rounded-full border text-xs font-semibold', i < step && 'border-transparent bg-brand-gradient text-brand-fg', i === step && 'border-brand text-brand', i > step && 'text-muted')}>{i < step ? <Check className="h-3 w-3" /> : i + 1}</span>
            <span className={i === step ? 'font-medium' : 'text-muted'}>{s}</span>
            {i < STEPS.length - 1 && <span className="mx-1 h-px w-6 bg-border" />}
          </li>
        ))}
      </ol>

      <Card className="max-w-2xl p-6">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} className="space-y-4">
            {step === 0 && (
              <>
                <Field label="Food type" error={errors.foodType}><Input value={form.foodType} onChange={set('foodType')} placeholder="e.g. Veg biryani" /></Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Servings" error={errors.servings}><Input type="number" min={1} max={10000} value={form.servings} onChange={set('servings')} /></Field>
                  <Field label="Diet"><Select value={form.diet} onChange={set('diet')}><option value="veg">Vegetarian</option><option value="non-veg">Non-vegetarian</option></Select></Field>
                </div>
                <Field label="Packaging"><Input value={form.packaging} onChange={set('packaging')} placeholder="Sealed containers, foil trays..." /></Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Prepared at"><Input type="datetime-local" value={form.preparedAt} onChange={set('preparedAt')} /></Field>
                  <Field label="Best before" error={errors.expiryAt}><Input type="datetime-local" value={form.expiryAt} onChange={set('expiryAt')} /></Field>
                </div>
              </>
            )}
            {step === 1 && (
              <>
                <Field label="Pickup address" error={errors.addressLine}><Input value={form.addressLine} onChange={set('addressLine')} placeholder="Street, area" /></Field>
                <Field label="City" error={errors.city}><Input value={form.city} onChange={set('city')} /></Field>
                <Field label="Drop a pin" hint="Click the map to mark the exact pickup spot (optional)."><LocationPicker value={form.pin} onChange={(pin) => setForm((f) => ({ ...f, pin }))} /></Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Pickup from" error={errors.pickupFrom}><Input type="datetime-local" value={form.pickupFrom} onChange={set('pickupFrom')} /></Field>
                  <Field label="Pickup until" error={errors.pickupTo}><Input type="datetime-local" value={form.pickupTo} onChange={set('pickupTo')} /></Field>
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <Field label="Photo (optional)" hint="JPG, PNG or WebP, up to 5 MB.">
                  <label className="hairline flex h-40 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-dashed bg-subtle/50 hover:bg-subtle">
                    {photo ? <img src={photo.url} alt="Food preview" className="h-full w-full object-cover" /> : <span className="flex flex-col items-center gap-1 text-sm text-muted"><ImagePlus className="h-6 w-6" />Upload a photo</span>}
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onPhoto} />
                  </label>
                </Field>
                <Field label="Notes"><Textarea value={form.notes} onChange={set('notes')} maxLength={500} placeholder="Gate code, contact person, allergens..." /></Field>
                <div className="rounded-lg bg-subtle p-4 text-sm">
                  <p className="font-medium">{form.foodType} <span className="font-mono text-muted">x {form.servings}</span></p>
                  <p className="text-muted">{form.addressLine}, {form.city}</p>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 flex justify-between">
          <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}><ArrowLeft className="h-4 w-4" />Back</Button>
          {step < STEPS.length - 1
            ? <Button onClick={next}>Continue<ArrowRight className="h-4 w-4" /></Button>
            : <Button onClick={submit} loading={loading}>Submit donation</Button>}
        </div>
      </Card>
    </>
  );
}
