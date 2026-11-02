'use client';

import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/admin/modal';
import { useToast } from '@/components/admin/toast';
import { Button, Card, FormError, PageHeader, Pill, Skeleton, Switch } from '@/components/admin/ui';
import { useResource } from '@/components/admin/use-resource';
import { DivisionBadge } from '@/components/site/division-badge';
import { ServiceIcon } from '@/components/site/service-icon';
import { api, errorMessage } from '@/lib/admin-api';
import type { Service } from '@/lib/types';

export default function ServicesAdminPage() {
  const { data, setData, error, loading } = useResource<Service[]>('/admin/services');
  const [toDelete, setToDelete] = useState<Service | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function toggle(s: Service, isActive: boolean) {
    setData((list) => list?.map((x) => (x.id === s.id ? { ...x, isActive } : x)) ?? null);
    try {
      await api(`/admin/services/${s.id}/active`, { method: 'PATCH', json: { isActive } });
      toast('success', `${s.name} ${isActive ? 'diaktifkan' : 'dinonaktifkan'}.`);
    } catch (e) {
      setData((list) => list?.map((x) => (x.id === s.id ? { ...x, isActive: !isActive } : x)) ?? null);
      toast('error', errorMessage(e));
    }
  }

  async function move(index: number, dir: -1 | 1) {
    if (!data) return;
    const next = [...data];
    const [item] = next.splice(index, 1);
    next.splice(index + dir, 0, item);
    setData(next);
    try {
      setData(await api<Service[]>('/admin/services/reorder', { method: 'PATCH', json: { ids: next.map((s) => s.id) } }));
    } catch (e) {
      setData(data);
      toast('error', errorMessage(e));
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await api(`/admin/services/${toDelete.id}`, { method: 'DELETE' });
      setData((list) => list?.filter((x) => x.id !== toDelete.id) ?? null);
      toast('success', `Layanan "${toDelete.name}" dihapus.`);
      setToDelete(null);
    } catch (e) {
      toast('error', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Services"
        desc="Hanya layanan berstatus Published dan Active yang tampil di website publik."
        actions={
          <Link href="/admin/services/new" className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-[0.93rem] font-semibold text-accent-ink hover:brightness-110">
            <Plus size={16} aria-hidden="true" /> Tambah layanan
          </Link>
        }
      />
      <FormError message={error} />

      <Card className="!p-0">
        {loading && !data ? (
          <div className="space-y-2 p-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : data && data.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-muted">Belum ada layanan.</p>
            <Link href="/admin/services/new" className="mt-3 inline-block text-accent hover:underline">Tambah layanan pertama</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-[0.93rem]">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-dim">
                <tr>
                  <th scope="col" className="w-20 px-4 py-3 font-medium">Urutan</th>
                  <th scope="col" className="px-4 py-3 font-medium">Layanan</th>
                  <th scope="col" className="px-4 py-3 font-medium">Divisi</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 font-medium">Aktif</th>
                  <th scope="col" className="px-4 py-3 font-medium">Di website</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data?.map((s, i) => {
                  const live = s.status === 'PUBLISHED' && s.isActive;
                  return (
                    <tr key={s.id} className="hover:bg-panel2/40">
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button type="button" aria-label={`Naikkan ${s.name}`} disabled={i === 0} onClick={() => move(i, -1)}
                            className="rounded p-1 text-dim hover:bg-panel2 hover:text-fg disabled:opacity-30"><ArrowUp size={16} /></button>
                          <button type="button" aria-label={`Turunkan ${s.name}`} disabled={i === data.length - 1} onClick={() => move(i, 1)}
                            className="rounded p-1 text-dim hover:bg-panel2 hover:text-fg disabled:opacity-30"><ArrowDown size={16} /></button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                            <ServiceIcon name={s.icon} className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium">{s.name}</p>
                            <p className="truncate font-mono text-xs text-dim">/services/{s.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><DivisionBadge division={s.division} /></td>
                      <td className="px-4 py-3">
                        {s.status === 'PUBLISHED' ? <Pill tone="accent">Published</Pill> : <Pill tone="muted">Draft</Pill>}
                      </td>
                      <td className="px-4 py-3">
                        <Switch checked={s.isActive} onChange={(v) => toggle(s, v)} label={`Aktifkan ${s.name}`} />
                      </td>
                      <td className="px-4 py-3">
                        {live ? <Pill tone="ok">● Tayang</Pill> : <Pill tone="warn">Tersembunyi</Pill>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          {live && (
                            <a href={`/services/${s.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`Lihat ${s.name} di website`}
                              className="rounded-lg p-2 text-dim hover:bg-panel2 hover:text-fg"><ExternalLink size={16} /></a>
                          )}
                          <Link href={`/admin/services/${s.id}`} aria-label={`Edit ${s.name}`}
                            className="rounded-lg p-2 text-dim hover:bg-panel2 hover:text-accent"><Pencil size={16} /></Link>
                          <button type="button" aria-label={`Hapus ${s.name}`} onClick={() => setToDelete(s)}
                            className="rounded-lg p-2 text-dim hover:bg-bad/10 hover:text-bad"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={!!toDelete}
        title="Hapus layanan?"
        message={<>Layanan <strong className="text-fg">{toDelete?.name}</strong> akan dihapus permanen dan halamannya tidak dapat diakses lagi. Jika hanya ingin menyembunyikan, nonaktifkan saja.</>}
        confirmLabel="Hapus layanan"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
