'use client';

import { Eye, EyeOff, Lock, LogIn } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { Button, FormError, Input } from '@/components/admin/ui';
import { api, ApiError } from '@/lib/admin-api';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const expired = params.get('expired') === '1';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api('/auth/login', { method: 'POST', json: { email: email.trim(), password } });
      const next = params.get('next');
      router.replace(next && next.startsWith('/admin') && next !== '/admin/login' ? next : '/admin/dashboard');
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 429 && !err.message.includes('dikunci')
          ? 'Terlalu banyak percobaan login. Tunggu 1 menit lalu coba lagi.'
          : (err as Error).message,
      );
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {expired && !error && (
        <p role="status" className="rounded-lg border border-signal/40 bg-signal/10 px-4 py-3 text-sm text-signal">
          Sesi Anda telah berakhir. Silakan login kembali.
        </p>
      )}
      <FormError message={error} />
      <div className="space-y-1.5">
        <label htmlFor="login-email" className="text-sm font-medium">Email</label>
        <Input id="login-email" type="email" autoComplete="username" value={email}
          onChange={(e) => setEmail(e.target.value)} placeholder="admin@perusahaan.co.id" autoFocus />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="login-password" className="text-sm font-medium">Password</label>
        <div className="relative">
          <Input id="login-password" type={show ? 'text' : 'password'} autoComplete="current-password"
            value={password} onChange={(e) => setPassword(e.target.value)} className="pr-11" />
          <button type="button" onClick={() => setShow((v) => !v)}
            aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-dim hover:text-fg">
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>
      <Button type="submit" loading={loading} className="w-full !py-3">
        {!loading && <LogIn size={18} aria-hidden="true" />} Masuk
      </Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,#000_10%,transparent_70%)]" />
      <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 animate-orbit rounded-full border border-dashed border-accent/20" />
      <div className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 animate-orbit-rev rounded-full border border-signal/15" />

      <div className="relative w-full max-w-sm animate-fade-up rounded-2xl border border-line2 bg-panel/90 p-7 shadow-[0_30px_80px_-30px_#d4a64a40] backdrop-blur">
        <div className="mb-7 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-accent/40 bg-accent/10 text-accent">
            <Lock size={22} aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-semibold">Admin CMS</h1>
          <p className="mt-1 text-sm text-muted">Masuk untuk mengelola konten website.</p>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
