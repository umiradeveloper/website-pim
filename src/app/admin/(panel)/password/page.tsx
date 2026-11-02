'use client';

import { Check, KeyRound, X } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/components/admin/toast';
import { Button, Card, Field, FormError, Input, PageHeader } from '@/components/admin/ui';
import { api } from '@/lib/admin-api';
import { cn } from '@/lib/utils';

export default function PasswordPage() {
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNew] = useState('');
  const [confirmPassword, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const rules = [
    { ok: newPassword.length >= 8, label: 'Minimal 8 karakter' },
    { ok: /[A-Za-z]/.test(newPassword), label: 'Mengandung huruf' },
    { ok: /\d/.test(newPassword), label: 'Mengandung angka' },
    { ok: !!newPassword && newPassword === confirmPassword, label: 'Konfirmasi sama' },
  ];
  const valid = rules.every((r) => r.ok) && currentPassword.length > 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) {
      setError('Lengkapi semua syarat password terlebih dahulu.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api('/auth/password', { method: 'PATCH', json: { currentPassword, newPassword, confirmPassword } });
      setCurrent('');
      setNew('');
      setConfirm('');
      toast('success', 'Password diganti. Sesi di perangkat lain otomatis keluar.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Change Password" desc="Setelah diganti, semua sesi login lain akan berakhir." />
      <Card className="max-w-xl">
        <form onSubmit={submit} noValidate className="space-y-5">
          <FormError message={error} />
          <Field id="pw-current" label="Password saat ini" required>
            <Input id="pw-current" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrent(e.target.value)} />
          </Field>
          <Field id="pw-new" label="Password baru" required>
            <Input id="pw-new" type="password" autoComplete="new-password" value={newPassword} maxLength={128} onChange={(e) => setNew(e.target.value)} />
          </Field>
          <Field id="pw-confirm" label="Ulangi password baru" required>
            <Input id="pw-confirm" type="password" autoComplete="new-password" value={confirmPassword} maxLength={128} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
          <ul className="grid grid-cols-2 gap-2 text-sm" aria-label="Syarat password">
            {rules.map((r) => (
              <li key={r.label} className={cn('flex items-center gap-2', r.ok ? 'text-ok' : 'text-dim')}>
                {r.ok ? <Check size={15} aria-hidden="true" /> : <X size={15} aria-hidden="true" />} {r.label}
              </li>
            ))}
          </ul>
          <Button type="submit" loading={saving}>
            <KeyRound size={16} aria-hidden="true" /> Ganti password
          </Button>
        </form>
      </Card>
    </>
  );
}
