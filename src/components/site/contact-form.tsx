'use client';

import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

type Values = { name: string; email: string; phone: string; subject: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;

const EMPTY: Values = { name: '', email: '', phone: '', subject: '', message: '' };

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = 'Nama wajib diisi (minimal 2 karakter).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'Masukkan alamat email yang valid.';
  if (v.phone.trim() && !/^[0-9+()\-\s]{6,30}$/.test(v.phone.trim()))
    e.phone = 'Nomor telepon hanya boleh berisi angka, spasi, +, -, dan ().';
  if (v.subject.trim().length < 3) e.subject = 'Subjek wajib diisi (minimal 3 karakter).';
  if (v.message.trim().length < 10) e.message = 'Pesan wajib diisi (minimal 10 karakter).';
  else if (v.message.length > 5000) e.message = 'Pesan maksimal 5000 karakter.';
  return e;
}

const newKey = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : undefined;

export function ContactForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const [reference, setReference] = useState('');
  const keyRef = useRef<string | undefined>(undefined);
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    keyRef.current = newKey();
  }, []);

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === 'sending') return;
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      formRef.current?.querySelector<HTMLElement>(`#cf-${first}`)?.focus();
      return;
    }

    setStatus('sending');
    setServerError('');
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          submissionKey: keyRef.current,
          website: honeypot.current?.value ?? '',
        }),
      });
      const data = (await res.json().catch(() => null)) as { reference?: string; message?: string | string[] } | null;
      if (res.status === 429) {
        throw new Error('Terlalu banyak pesan dikirim dalam waktu singkat. Silakan coba lagi dalam 10 menit.');
      }
      if (!res.ok) {
        const msg = Array.isArray(data?.message) ? data?.message[0] : data?.message;
        throw new Error(
          res.status === 400 && msg ? msg : 'Pesan gagal dikirim. Periksa koneksi Anda lalu coba lagi.',
        );
      }
      setReference(data?.reference ?? '');
      setStatus('done');
    } catch (err) {
      setServerError((err as Error).message || 'Pesan gagal dikirim. Silakan coba lagi.');
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <div role="status" className="glow-card flex flex-col items-start gap-4 p-8">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ok/15 text-ok">
          <CheckCircle2 size={30} aria-hidden="true" />
        </span>
        <h2 className="text-2xl font-semibold">Pesan terkirim</h2>
        <p className="text-muted">
          Terima kasih, {values.name.split(' ')[0]}. Tim kami akan menghubungi Anda melalui {values.email} dalam 1×24
          jam kerja.
        </p>
        {reference && (
          <p className="rounded-lg border border-line2 bg-ink px-4 py-2 font-mono text-sm">
            Nomor referensi: <span className="text-accent">{reference}</span>
          </p>
        )}
        <button
          type="button"
          className="btn-ghost mt-2"
          onClick={() => {
            setValues(EMPTY);
            keyRef.current = newKey();
            setStatus('idle');
          }}
        >
          Kirim pesan lain
        </button>
      </div>
    );
  }

  const field = 'mt-2 w-full rounded-lg border bg-ink px-4 py-3 text-base text-fg placeholder:text-dim transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30';
  const border = (k: keyof Values) => (errors[k] ? 'border-bad' : 'border-line2');
  const Err = ({ k }: { k: keyof Values }) =>
    errors[k] ? (
      <p id={`cf-${k}-err`} className="mt-1.5 flex items-center gap-1.5 text-sm text-bad">
        <AlertCircle size={14} aria-hidden="true" /> {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof Values) => ({
    'aria-invalid': !!errors[k],
    'aria-describedby': errors[k] ? `cf-${k}-err` : undefined,
  });

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="glow-card space-y-5 p-6 sm:p-8">
      <div className="relative z-10 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className="text-sm font-medium">
            Nama lengkap <span className="text-bad" aria-hidden="true">*</span>
          </label>
          <input id="cf-name" name="name" autoComplete="name" value={values.name} onChange={set('name')}
            maxLength={120} required className={cn(field, border('name'))} placeholder="Budi Santoso" {...aria('name')} />
          <Err k="name" />
        </div>
        <div>
          <label htmlFor="cf-email" className="text-sm font-medium">
            Email <span className="text-bad" aria-hidden="true">*</span>
          </label>
          <input id="cf-email" name="email" type="email" autoComplete="email" value={values.email} onChange={set('email')}
            maxLength={191} required className={cn(field, border('email'))} placeholder="budi@perusahaan.com" {...aria('email')} />
          <Err k="email" />
        </div>
        <div>
          <label htmlFor="cf-phone" className="text-sm font-medium">
            Nomor telepon <span className="font-normal text-dim">(opsional)</span>
          </label>
          <input id="cf-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" value={values.phone}
            onChange={set('phone')} maxLength={30} className={cn(field, border('phone'))} placeholder="0812 3456 7890" {...aria('phone')} />
          <Err k="phone" />
        </div>
        <div>
          <label htmlFor="cf-subject" className="text-sm font-medium">
            Subjek <span className="text-bad" aria-hidden="true">*</span>
          </label>
          <input id="cf-subject" name="subject" value={values.subject} onChange={set('subject')} maxLength={200}
            required className={cn(field, border('subject'))} placeholder="Permintaan penawaran aplikasi web" {...aria('subject')} />
          <Err k="subject" />
        </div>
      </div>

      <div className="relative z-10">
        <div className="flex items-baseline justify-between">
          <label htmlFor="cf-message" className="text-sm font-medium">
            Pesan <span className="text-bad" aria-hidden="true">*</span>
          </label>
          <span className="font-mono text-xs text-dim">{values.message.length}/5000</span>
        </div>
        <textarea id="cf-message" name="message" rows={6} value={values.message} onChange={set('message')}
          maxLength={5000} required className={cn(field, border('message'), 'resize-y')}
          placeholder="Ceritakan kebutuhan Anda: jenis sistem, target waktu, dan kendala saat ini." {...aria('message')} />
        <Err k="message" />
      </div>

      {/* Honeypot anti-spam: tidak terlihat oleh manusia maupun pembaca layar */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" ref={honeypot} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {status === 'error' && serverError && (
        <div role="alert" className="relative z-10 flex items-start gap-2 rounded-lg border border-bad/40 bg-bad/10 px-4 py-3 text-sm text-[#ffb3b3]">
          <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> {serverError}
        </div>
      )}

      <div className="relative z-10 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-dim">
          Dengan mengirim formulir, Anda menyetujui{' '}
          <Link href="/privacy" className="text-muted underline underline-offset-2 hover:text-fg">Kebijakan Privasi</Link>.
        </p>
        <button type="submit" disabled={status === 'sending'} className="btn-primary shrink-0">
          {status === 'sending' ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
          {status === 'sending' ? 'Mengirim…' : 'Kirim Pesan'}
        </button>
      </div>
    </form>
  );
}
