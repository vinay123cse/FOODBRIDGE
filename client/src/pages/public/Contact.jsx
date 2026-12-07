import { useState } from 'react';
import { toast } from 'sonner';
import { Mail, MapPin } from 'lucide-react';
import { Button, Field, Input, Textarea } from '../../components/ui';

export default function Contact() {
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    // Demo form: wire to your backend or a form service (Formspree, Resend, etc.).
    setSent(true);
    toast.success('Thanks! We will get back to you soon.');
  };
  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-4 py-20 md:grid-cols-2">
      <div>
        <h1 className="text-5xl font-semibold tracking-tightest">Say hello.</h1>
        <p className="mt-4 text-muted">Questions, partnerships or press. We reply within a day.</p>
        <ul className="mt-8 space-y-3 text-sm">
          <li className="flex items-center gap-3"><Mail className="h-4 w-4 text-brand" />hello@foodbridge.app</li>
          <li className="flex items-center gap-3"><MapPin className="h-4 w-4 text-brand" />Jaipur, India</li>
        </ul>
      </div>
      <form onSubmit={submit} className="hairline space-y-4 rounded-2xl bg-card p-6">
        <Field label="Name"><Input required name="name" /></Field>
        <Field label="Email"><Input required type="email" name="email" /></Field>
        <Field label="Message"><Textarea required name="message" rows={4} /></Field>
        <Button type="submit" disabled={sent} className="w-full">{sent ? 'Sent' : 'Send message'}</Button>
      </form>
    </div>
  );
}
