'use client';

import { Loader2 } from 'lucide-react';
import { forwardRef } from 'react';
import type { MessageStatus } from '@/lib/types';
import { cn, MESSAGE_STATUS } from '@/lib/utils';

export const inputClass =
  'w-full rounded-lg border border-line2 bg-ink px-3.5 py-2.5 text-[0.95rem] text-fg placeholder:text-dim transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 aria-[invalid=true]:border-bad';

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...p },
  ref,
) {
  return <input ref={ref} className={cn(inputClass, className)} {...p} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...p }, ref) {
    return <textarea ref={ref} className={cn(inputClass, 'min-h-[110px] resize-y leading-relaxed', className)} {...p} />;
  },
);

export function Select({ className, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(inputClass, 'pr-8', className)} {...p} />;
}

export function Field({
  id,
  label,
  hint,
  required,
  count,
  max,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  required?: boolean;
  count?: number;
  max?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-fg">
          {label} {required && <span className="text-bad" aria-hidden="true">*</span>}
        </label>
        {max !== undefined && count !== undefined && (
          <span className={cn('font-mono text-xs', count > max ? 'text-bad' : 'text-dim')}>
            {count}/{max}
          </span>
        )}
      </div>
      {children}
      {hint && <p className="text-xs text-dim">{hint}</p>}
    </div>
  );
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger' | 'subtle';
  loading?: boolean;
  size?: 'sm' | 'md';
};

export function Button({ variant = 'primary', loading, size = 'md', className, children, disabled, ...p }: BtnProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
        size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-4 py-2.5 text-[0.93rem]',
        variant === 'primary' && 'bg-accent text-accent-ink hover:brightness-110',
        variant === 'ghost' && 'border border-line2 bg-panel2 text-fg hover:border-accent/60',
        variant === 'danger' && 'bg-bad text-[#2a0606] hover:bg-[#ff8a8a]',
        variant === 'subtle' && 'text-muted hover:bg-panel2 hover:text-fg',
        className,
      )}
      disabled={disabled || loading}
      {...p}
    >
      {loading && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cn('min-w-0 rounded-xl border border-line bg-panel p-5 sm:p-6', className)}>{children}</section>;
}

export function PageHeader({ title, desc, actions }: { title: string; desc?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold sm:text-[1.7rem]">{title}</h1>
        {desc && <p className="mt-1 max-w-2xl text-[0.95rem] text-muted">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatusPill({ status }: { status: MessageStatus }) {
  const s = MESSAGE_STATUS[status];
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium', s.tone)}>
      {s.label}
    </span>
  );
}

export function Pill({ tone, children }: { tone: 'ok' | 'warn' | 'muted' | 'accent'; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tone === 'ok' && 'border-ok/40 bg-ok/10 text-ok',
        tone === 'warn' && 'border-signal/40 bg-signal/10 text-signal',
        tone === 'muted' && 'border-line2 bg-panel2 text-muted',
        tone === 'accent' && 'border-accent/40 bg-accent/10 text-accent',
      )}
    >
      {children}
    </span>
  );
}

export function FormError({ message, details }: { message?: string; details?: string[] }) {
  if (!message) return null;
  return (
    <div role="alert" className="rounded-lg border border-bad/40 bg-bad/10 px-4 py-3 text-sm text-[#ffc2c2]">
      <p className="font-medium">{message}</p>
      {details && details.length > 1 && (
        <ul className="mt-1 list-disc pl-5">
          {details.slice(1).map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-panel2', className)} />;
}

export function Switch({
  checked,
  onChange,
  label,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  id?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition',
        checked ? 'border-ok/60 bg-ok/30' : 'border-line2 bg-panel2',
      )}
    >
      <span
        className={cn(
          'inline-block h-4 w-4 rounded-full transition-transform',
          checked ? 'translate-x-6 bg-ok' : 'translate-x-1 bg-dim',
        )}
      />
    </button>
  );
}

/** Ditampilkan saat data halaman gagal dimuat, supaya admin tidak mengisi form kosong lalu menimpa konten. */
export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-bad/40 bg-bad/10 p-6">
      <p className="font-semibold text-fg">Data belum dapat dimuat</p>
      <p className="mt-1 text-sm text-[#ffc2c2]">{message}</p>
      <p className="mt-1 text-sm text-muted">Form disembunyikan agar konten yang tersimpan tidak tertimpa data kosong.</p>
      <Button type="button" variant="ghost" size="sm" className="mt-4" onClick={onRetry}>Coba lagi</Button>
    </div>
  );
}
