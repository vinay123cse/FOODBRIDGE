import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Zap, MapPin, BellRing, ShieldCheck, BarChart3, Plus, Minus, Check, Star } from 'lucide-react';
import { Counter } from '../../components/Counter';
import { Kbd } from '../../components/ui';
import { api } from '../../lib/api';

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { type: 'spring', stiffness: 160, damping: 22 },
};

function HeroMockup() {
  const rows = [['FB-91A2', 'Veg biryani', 'pending', 'bg-pending'], ['FB-77C0', 'Dal & rice', 'assigned', 'bg-assigned'], ['FB-3E18', 'Paneer curry', 'collected', 'bg-collected']];
  return (
    <div className="relative mx-auto mt-16 max-w-4xl">
      <div className="glow absolute inset-x-10 -top-10 h-64" />
      <div className="hairline relative overflow-hidden rounded-2xl bg-card shadow-2xl">
        <div className="flex items-center gap-1.5 border-b px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-rejected/70" /><span className="h-2.5 w-2.5 rounded-full bg-pending/70" /><span className="h-2.5 w-2.5 rounded-full bg-collected/70" />
          <span className="ml-3 font-mono text-xs text-muted">foodbridge.app/admin</span>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-3">
          {[['Meals saved', '12,480'], ['Open pickups', '14'], ['Agents live', '9']].map(([l, v]) => (
            <div key={l} className="hairline rounded-xl p-4"><p className="text-xs text-muted">{l}</p><p className="mt-1 font-mono text-2xl font-semibold">{v}</p></div>
          ))}
        </div>
        <div className="space-y-2 px-5 pb-5">
          {rows.map(([id, f, s, c]) => (
            <div key={id} className="hairline flex items-center justify-between rounded-lg px-4 py-2.5 text-sm">
              <span className="flex items-center gap-3"><span className="font-mono text-xs text-muted">{id}</span>{f}</span>
              <span className="flex items-center gap-1.5 text-xs capitalize text-muted"><span className={`h-1.5 w-1.5 rounded-full ${c}`} />{s}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const bento = [
  { icon: Zap, title: 'Same-day pickups', text: 'Post a donation in under a minute. An agent is at your door before the food goes cold.', span: 'md:col-span-2', visual: 'bars' },
  { icon: MapPin, title: 'Live status', text: 'Pending, accepted, assigned, collected. Every step, timestamped.', span: '', visual: 'pulse' },
  { icon: BellRing, title: 'Instant updates', text: 'In-app and email notifications on every status change.', span: '', visual: 'bell' },
  { icon: ShieldCheck, title: 'Verified and safe', text: 'Role-based access, audit history and photo proof of collection.', span: '', visual: null },
  { icon: BarChart3, title: 'Impact you can measure', text: 'Meals saved, donors, agents and cities - all in one dashboard, exportable to CSV.', span: 'md:col-span-2', visual: 'spark' },
];

function Visual({ kind }) {
  if (kind === 'bars') return <div className="mt-5 flex h-14 items-end gap-1.5">{[30, 55, 40, 80, 60, 95, 70].map((h, i) => <motion.div key={i} className="w-5 rounded-t bg-brand-gradient" initial={{ height: 0 }} whileInView={{ height: `${h}%` }} viewport={{ once: true }} transition={{ delay: i * 0.05, type: 'spring' }} />)}</div>;
  if (kind === 'pulse') return <div className="relative mt-5 h-14"><span className="absolute left-3 top-3 h-3 w-3 rounded-full bg-brand" /><span className="absolute left-3 top-3 h-3 w-3 animate-ping rounded-full bg-brand/60" /></div>;
  if (kind === 'bell') return <div className="mt-5 flex h-14 items-center"><BellRing className="h-8 w-8 animate-float text-brand" /></div>;
  if (kind === 'spark') return <svg viewBox="0 0 200 50" className="mt-5 h-14 w-full" aria-hidden="true"><motion.path d="M0 40 L30 32 L60 36 L90 20 L120 26 L150 10 L200 4" fill="none" stroke="rgb(var(--brand))" strokeWidth="2.5" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.4 }} /></svg>;
  return null;
}

const steps = [
  ['Donate', 'Post surplus food with a photo, quantity and pickup window.'],
  ['Review', 'An admin accepts the request, or rejects it with a reason.'],
  ['Dispatch', 'The closest available agent is assigned.'],
  ['Collect', 'The agent picks it up and marks it collected, with proof.'],
];

const faqs = [
  ['What kind of food can I donate?', 'Freshly prepared or sealed food that is safe to eat. Add the prepared-at or expiry time so agents can prioritise.'],
  ['Does it cost anything?', 'No. FoodBridge is free for donors and agents.'],
  ['How fast is a pickup?', 'Most requests are reviewed within minutes. You choose a pickup window and we work inside it.'],
  ['Can I cancel a donation?', 'Yes, any time while it is still pending.'],
];

const testimonials = [
  ['We used to throw away trays every night. Now it is 15 clicks and it is gone by 10pm.', 'Meera K.', 'Head chef, Spice Route'],
  ['The status tracking is what sold us. Donors always know where their food is.', 'Arjun P.', 'Ops lead, City Kitchen NGO'],
  ['I get my pickups, one tap to collect, done. Zero phone calls.', 'Vikram S.', 'Pickup agent'],
];

export default function Landing() {
  const reduce = useReducedMotion();
  const [impact, setImpact] = useState({ mealsSaved: 12480, donors: 340, agents: 96, cities: 12 });
  const [open, setOpen] = useState(0);
  useEffect(() => { api.get('/public/impact').then((r) => r.data.mealsSaved > 0 && setImpact(r.data)).catch(() => {}); }, []);

  return (
    <>
      {/* Hero */}
      <section className="dot-grid relative overflow-hidden px-4 pb-20 pt-20 text-center md:pt-28">
        <div className="mx-auto max-w-4xl">
          <motion.span {...(reduce ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } })} className="hairline inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />Now live in 12 cities <ArrowRight className="h-3 w-3" />
          </motion.span>
          <h1 className="mt-6 text-5xl font-semibold leading-[1.02] tracking-tightest sm:text-7xl md:text-[88px]">
            Surplus food.<br />Zero <span className="text-gradient">waste.</span> Same day.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted">Donors post. Admins dispatch. Agents collect. Every plate tracked in real time, from kitchen to community.</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/signup" className="inline-flex h-12 items-center gap-2 rounded-full bg-brand-gradient px-7 font-semibold text-brand-fg shadow-[0_12px_32px_-10px_rgb(var(--brand)/0.8)] transition hover:brightness-105">Start donating <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/signup" className="hairline inline-flex h-12 items-center gap-2 rounded-full bg-card px-6 font-medium hover:bg-subtle">Become an agent <Kbd>A</Kbd></Link>
          </div>
        </div>
        <HeroMockup />
      </section>

      {/* Trust strip */}
      <section className="border-y py-8">
        <p className="mb-5 text-center text-xs uppercase tracking-widest text-muted">Trusted by NGOs and kitchens</p>
        <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_15%,#000_85%,transparent)]">
          <div className="flex w-max animate-marquee gap-14 px-7 text-lg font-semibold text-muted/70">
            {[...Array(2)].flatMap((_, k) => ['Spice Route', 'City Kitchen', 'Annapurna Trust', 'GreenLeaf', 'Seva Foods', 'Roti Bank'].map((n) => <span key={`${k}-${n}`}>{n}</span>))}
          </div>
        </div>
      </section>

      {/* Bento */}
      <section className="mx-auto max-w-6xl px-4 py-24">
        <motion.div {...reveal} className="mb-12 max-w-xl">
          <h2 className="text-4xl font-semibold tracking-tightest md:text-5xl">Built for speed. Designed for trust.</h2>
          <p className="mt-3 text-muted">Everything a food-rescue team needs, nothing it does not.</p>
        </motion.div>
        <div className="grid gap-4 md:grid-cols-3">
          {bento.map((b) => (
            <motion.div key={b.title} {...reveal} className={`hairline rounded-2xl bg-card p-6 ${b.span}`}>
              <b.icon className="h-5 w-5 text-brand" />
              <h3 className="mt-4 font-semibold">{b.title}</h3>
              <p className="mt-1 text-sm text-muted">{b.text}</p>
              <Visual kind={b.visual} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Counters */}
      <section className="border-y bg-subtle/50 py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 text-center md:grid-cols-4">
          {[['Meals saved', impact.mealsSaved, '+'], ['Donors', impact.donors, ''], ['Agents', impact.agents, ''], ['Cities', impact.cities, '']].map(([l, v, s]) => (
            <div key={l}><p className="text-4xl font-semibold tracking-tight md:text-5xl"><Counter to={v} suffix={s} /></p><p className="mt-1 text-sm text-muted">{l}</p></div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-24">
        <motion.h2 {...reveal} className="mb-12 text-4xl font-semibold tracking-tightest md:text-5xl">How it works</motion.h2>
        <div className="relative grid gap-6 md:grid-cols-4">
          <div className="absolute left-0 right-0 top-5 hidden h-px bg-border md:block" />
          {steps.map(([t, d], i) => (
            <motion.div key={t} {...reveal} transition={{ ...reveal.transition, delay: i * 0.08 }} className="relative">
              <span className="relative z-10 grid h-10 w-10 place-items-center rounded-full bg-brand-gradient font-mono text-sm font-semibold text-brand-fg">{i + 1}</span>
              <h3 className="mt-4 font-semibold">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map(([q, n, r]) => (
            <motion.figure key={n} {...reveal} className="hairline rounded-2xl bg-card p-6">
              <div className="flex gap-0.5 text-pending">{[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
              <blockquote className="mt-4 text-[15px] leading-relaxed">&ldquo;{q}&rdquo;</blockquote>
              <figcaption className="mt-4 text-sm"><span className="font-medium">{n}</span><span className="text-muted"> · {r}</span></figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-2xl px-4 pb-24">
        <h2 className="mb-8 text-center text-4xl font-semibold tracking-tightest">Questions, answered.</h2>
        <div className="divide-y rounded-2xl hairline bg-card">
          {faqs.map(([q, a], i) => (
            <div key={q}>
              <button className="flex w-full items-center justify-between px-5 py-4 text-left font-medium" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                {q}{open === i ? <Minus className="h-4 w-4 text-muted" /> : <Plus className="h-4 w-4 text-muted" />}
              </button>
              {open === i && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="px-5 pb-4 text-sm text-muted">{a}</motion.p>}
            </div>
          ))}
        </div>
      </section>

      {/* CTA banner */}
      <section className="px-4 pb-24">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-brand-gradient px-6 py-16 text-center text-brand-fg">
          <h2 className="text-4xl font-semibold tracking-tightest md:text-6xl">Feed people, not landfills.</h2>
          <p className="mx-auto mt-3 max-w-md opacity-80">Join in two minutes. Your first pickup could be today.</p>
          <Link to="/signup" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-[#0B0F0D] px-7 font-semibold text-white">Get started <Check className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}
