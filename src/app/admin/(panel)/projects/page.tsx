'use client';

import { ExternalLink, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/admin/modal';
import { useToast } from '@/components/admin/toast';
import { Card, FormError, PageHeader, Pill, Skeleton } from '@/components/admin/ui';
import { useResource } from '@/components/admin/use-resource';
import { DivisionBadge } from '@/components/site/division-badge';
import { DivisionIcon } from '@/components/site/service-icon';
import { api, errorMessage } from '@/lib/admin-api';
import type { Project } from '@/lib/types';

export default function ProjectsAdminPage() {
  const { data, setData, error, loading } = useResource<Project[]>('/admin/projects');
  const [toDelete, setToDelete] = useState<Project | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await api(`/admin/projects/${toDelete.id}`, { method: 'DELETE' });
      setData((list) => list?.filter((x) => x.id !== toDelete.id) ?? null);
      toast('success', `Proyek "${toDelete.name}" dihapus.`);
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
        title="Projects"
        desc="Proyek berstatus Published tampil di halaman Proyek. Tandai bintang untuk tampil di beranda (maksimal 3)."
        actions={
          <Link href="/admin/projects/new" className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-[0.93rem] font-semibold text-accent-ink hover:brightness-110">
            <Plus size={16} aria-hidden="true" /> Tambah proyek
          </Link>
        }
      />
      <FormError message={error} />

      <Card className="!p-0">
        {loading && !data ? (
          <div className="space-y-2 p-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
        ) : data && data.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-muted">Belum ada proyek.</p>
            <Link href="/admin/projects/new" className="mt-3 inline-block text-accent hover:underline">Tambah proyek pertama</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-[0.93rem]">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-dim">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Proyek</th>
                  <th scope="col" className="px-4 py-3 font-medium">Divisi</th>
                  <th scope="col" className="px-4 py-3 font-medium">Klien · Lokasi</th>
                  <th scope="col" className="px-4 py-3 font-medium">Tahun</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data?.map((p) => (
                  <tr key={p.id} className="hover:bg-panel2/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-ink">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <DivisionIcon division={p.division} className="h-5 w-5 text-dim" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 font-medium">
                            {p.isFeatured && <Star size={14} className="fill-signal text-signal" aria-label="Tampil di beranda" />}
                            {p.name}
                          </p>
                          <p className="truncate font-mono text-xs text-dim">/projects/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><DivisionBadge division={p.division} /></td>
                    <td className="max-w-[220px] px-4 py-3">
                      <p className="truncate">{p.client}</p>
                      <p className="truncate text-sm text-dim">{p.location}</p>
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">{p.year}</td>
                    <td className="px-4 py-3">
                      {p.status === 'PUBLISHED' ? <Pill tone="ok">● Tayang</Pill> : <Pill tone="muted">Draft</Pill>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        {p.status === 'PUBLISHED' && (
                          <a href={`/projects/${p.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`Lihat ${p.name} di website`}
                            className="rounded-lg p-2 text-dim hover:bg-panel2 hover:text-fg"><ExternalLink size={16} /></a>
                        )}
                        <Link href={`/admin/projects/${p.id}`} aria-label={`Edit ${p.name}`}
                          className="rounded-lg p-2 text-dim hover:bg-panel2 hover:text-accent"><Pencil size={16} /></Link>
                        <button type="button" aria-label={`Hapus ${p.name}`} onClick={() => setToDelete(p)}
                          className="rounded-lg p-2 text-dim hover:bg-bad/10 hover:text-bad"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={!!toDelete}
        title="Hapus proyek?"
        message={<>Proyek <strong className="text-fg">{toDelete?.name}</strong> akan dihapus permanen. Jika hanya ingin menyembunyikan, ubah statusnya menjadi Draft.</>}
        confirmLabel="Hapus proyek"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
