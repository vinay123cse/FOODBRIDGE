import { forwardRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, X } from 'lucide-react';
import { cn } from '../../lib/utils';

const variants = {
  primary: 'bg-brand-gradient text-brand-fg font-semibold hover:brightness-105 shadow-[0_0_0_1px_rgb(var(--brand)/0.4),0_8px_24px_-8px_rgb(var(--brand)/0.6)]',
  outline: 'hairline bg-card hover:bg-subtle',
  ghost: 'hover:bg-subtle',
  danger: 'bg-rejected text-white hover:brightness-110',
  dark: 'bg-fg text-bg hover:opacity-90',
};
const sizes = { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4 text-sm', lg: 'h-12 px-6 text-base', icon: 'h-9 w-9' };

export const Button = forwardRef(function Button({ variant = 'primary', size = 'md', loading, pill, className, children, disabled, ...props }, ref) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn('inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50', pill && 'rounded-full', variants[variant], sizes[size], className)}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
});

export const Card = ({ className, ...p }) => <div className={cn('hairline rounded-xl bg-card', className)} {...p} />;

export const Badge = ({ className, ...p }) => (
  <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium', className)} {...p} />
);

export const Kbd = ({ children }) => (
  <kbd className="hairline rounded-md bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-muted">{children}</kbd>
);

export const Skeleton = ({ className }) => <div className={cn('animate-pulse rounded-lg bg-subtle', className)} />;

export const Label = ({ className, ...p }) => <label className={cn('mb-1.5 block text-sm font-medium', className)} {...p} />;

const fieldBase = 'w-full rounded-lg hairline bg-card px-3 text-sm placeholder:text-muted/70 transition focus-visible:ring-offset-0 disabled:opacity-60';
export const Input = forwardRef(({ className, ...p }, ref) => <input ref={ref} className={cn(fieldBase, 'h-10', className)} {...p} />);
export const Textarea = forwardRef(({ className, ...p }, ref) => <textarea ref={ref} className={cn(fieldBase, 'min-h-[88px] py-2', className)} {...p} />);
export const Select = forwardRef(({ className, children, ...p }, ref) => (
  <select ref={ref} className={cn(fieldBase, 'h-10', className)} {...p}>{children}</select>
));

export function Field({ label, error, hint, children }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      {children}
      {error ? <p role="alert" className="mt-1 text-xs text-rejected">{Array.isArray(error) ? error[0] : error}</p> : hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-14 text-center">
      <div className="relative mb-4">
        <div className="glow absolute inset-0 -z-10 scale-150" />
        <div className="hairline grid h-14 w-14 place-items-center rounded-2xl bg-card">{Icon && <Icon className="h-6 w-6 text-muted" />}</div>
      </div>
      <h3 className="font-semibold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Centered modal (side="center") or right-hand drawer (side="right"). Closes on Esc / backdrop click. */
export function Modal({ open, onClose, title, children, side = 'center', width = 'max-w-md' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  const panel = side === 'right'
    ? { className: 'fixed right-0 top-0 h-full w-full max-w-md overflow-y-auto border-l', initial: { x: 40, opacity: 0 }, animate: { x: 0, opacity: 1 } }
    : { className: cn('relative w-full rounded-2xl border', width), initial: { y: 12, scale: 0.98, opacity: 0 }, animate: { y: 0, scale: 1, opacity: 1 } };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={cn('fixed inset-0 z-50', side === 'center' && 'grid place-items-center p-4')} role="dialog" aria-modal="true" aria-label={title}>
          <motion.div className="absolute inset-0 bg-black/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className={cn('bg-card p-6 shadow-2xl', panel.className)}
            initial={panel.initial} animate={panel.animate} exit={panel.initial}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
              <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-muted hover:bg-subtle"><X className="h-4 w-4" /></button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
