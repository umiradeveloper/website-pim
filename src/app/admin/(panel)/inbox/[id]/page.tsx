'use client';

import { ArrowLeft, Mail, Phone, Save } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CopyButton } from '@/components/site/copy-button';
import { useToast } from '@/components/admin/toast';
import { Button, Card, Field, FormError, PageHeader, Select, Skeleton, StatusPill, Textarea } from '@/components/admin/ui';
import { useResource } from '@/components/admin/use-resource';
import { api, errorMessage } from '@/lib/admin-api';
import type { MessageDetail, MessageStatus } from '@/lib/types';
import { formatDate, MESSAGE_STATUS } from '@/lib/utils';

export default function MessageDetailPage() {
  const { id } = useParams<{ id: string }>();
  const valid = /^\d+$/.test(id);
  const { data, setData, error, loading } = useResource<MessageDetail>(valid ? `/admin/messages/${id}` : null);
  const [status, setStatus] = useState<MessageStatus>('NEW');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (data) {
      setStatus(data.status);
      setNote(data.internalNote ?? '');
    }
  }, [data]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api<MessageDetail>(`/admin/messages/${id}`, { method: 'PATCH', json: { status, internalNote: note } });
      setData(updated);
      toast('success', 'Status dan catatan disimpan.');
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (!valid || error) {
    return (
      <div className="space-y-4">
        <FormError message={error || 'Pesan tidak ditemukan.'} />
        <Link href="/admin/inbox" className="text-accent hover:underline">Kembali ke inbox</Link>
      </div>
    );
  }
  if (loading && !data) return <Skeleton className="h-[500px]" />;
  if (!data) return null;

  const dirty = status !== data.status || note !== (data.internalNote ?? '');

  return (
    <>
      <Link href="/admin/inbox" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft size={16} aria-hidden="true" /> Kembali ke inbox
      </Link>
      <PageHeader title={data.subject} desc={`${data.reference} · diterima ${formatDate(data.createdAt)}`} />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex flex-wrap items-center gap-3 border-b border-line pb-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 font-semibold text-accent">
              {data.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{data.name}</p>
              <p className="text-sm text-dim">{data.email}</p>
            </div>
            <StatusPill status={data.status} />
          </div>
          <p className="mt-5 whitespace-pre-wrap break-words leading-relaxed text-fg/90">{data.message}</p>
        </Card>

        <div className="space-y-6">
          <Card className="space-y-3">
            <h2 className="text-lg font-semibold">Kontak pengirim</h2>
            <div className="flex items-center gap-3 rounded-lg border border-line bg-ink px-3 py-2.5">
              <Mail size={16} className="shrink-0 text-accent" aria-hidden="true" />
              <a href={`mailto:${data.email}?subject=${encodeURIComponent(`Re: ${data.subject}`)}`} className="min-w-0 flex-1 truncate text-sm hover:text-accent">
                {data.email}
              </a>
              <CopyButton value={data.email} label="email" />
            </div>
            {data.phone && (
              <div className="flex items-center gap-3 rounded-lg border border-line bg-ink px-3 py-2.5">
                <Phone size={16} className="shrink-0 text-accent" aria-hidden="true" />
                <a href={`tel:${data.phone.replace(/[^\d+]/g, '')}`} className="min-w-0 flex-1 truncate text-sm hover:text-accent">{data.phone}</a>
                <CopyButton value={data.phone} label="nomor telepon" />
              </div>
            )}
          </Card>

          <Card>
            <form onSubmit={save} className="space-y-4">
              <h2 className="text-lg font-semibold">Tindak lanjut</h2>
              <Field id="m-status" label="Status">
                <Select id="m-status" value={status} onChange={(e) => setStatus(e.target.value as MessageStatus)}>
                  {(Object.keys(MESSAGE_STATUS) as MessageStatus[]).map((s) => (
                    <option key={s} value={s}>{MESSAGE_STATUS[s].label}</option>
                  ))}
                </Select>
              </Field>
              <Field id="m-note" label="Catatan internal" hint="Hanya terlihat oleh admin." count={note.length} max={5000}>
                <Textarea id="m-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={5000}
                  placeholder="Contoh: Sudah ditelepon 21/10, minta proposal dikirim Jumat." />
              </Field>
              <Button type="submit" loading={saving} disabled={!dirty} className="w-full">
                <Save size={16} aria-hidden="true" /> Simpan perubahan
              </Button>
              <p className="text-xs text-dim">Terakhir diperbarui {formatDate(data.updatedAt)}</p>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
