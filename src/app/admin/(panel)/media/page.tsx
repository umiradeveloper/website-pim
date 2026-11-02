'use client';

import { Check, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { uploadMedia } from '@/components/admin/media-picker';
import { ConfirmDialog } from '@/components/admin/modal';
import { useToast } from '@/components/admin/toast';
import { Button, Card, FormError, Input, PageHeader, Pill, Skeleton } from '@/components/admin/ui';
import { useResource } from '@/components/admin/use-resource';
import { api, errorMessage } from '@/lib/admin-api';
import type { MediaItem } from '@/lib/types';
import { cn, formatBytes, formatDate } from '@/lib/utils';

export default function MediaPage() {
  const { data, setData, error, loading } = useResource<MediaItem[]>('/admin/media');
  const cfg = useResource<{ maxBytes: number; allowedTypes: string[] }>('/admin/media/config');
  const [uploading, setUploading] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [toDelete, setToDelete] = useState<MediaItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [altDraft, setAltDraft] = useState<Record<number, string>>({});
  const toast = useToast();

  const allowed = cfg.data?.allowedTypes ?? ['image/jpeg', 'image/png', 'image/webp'];
  const maxBytes = cfg.data?.maxBytes ?? 2 * 1024 * 1024;

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    for (const file of Array.from(files)) {
      // Pemeriksaan awal di browser untuk umpan balik cepat; backend tetap memvalidasi isi file.
      if (!allowed.includes(file.type)) {
        toast('error', `${file.name}: format tidak didukung.`);
        continue;
      }
      if (file.size > maxBytes) {
        toast('error', `${file.name}: melebihi batas ${formatBytes(maxBytes)}.`);
        continue;
      }
      setUploading((n) => n + 1);
      try {
        const m = await uploadMedia(file);
        setData((list) => [m, ...(list ?? [])]);
        toast('success', `${file.name} diunggah.`);
      } catch (e) {
        toast('error', `${file.name}: ${errorMessage(e)}`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  }

  async function saveAlt(m: MediaItem) {
    const alt = altDraft[m.id];
    if (alt === undefined || alt === m.alt) return;
    try {
      await api(`/admin/media/${m.id}`, { method: 'PATCH', json: { alt } });
      setData((list) => list?.map((x) => (x.id === m.id ? { ...x, alt } : x)) ?? null);
      toast('success', 'Teks alternatif disimpan.');
    } catch (e) {
      toast('error', errorMessage(e));
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api(`/admin/media/${toDelete.id}`, { method: 'DELETE' });
      setData((list) => list?.filter((x) => x.id !== toDelete.id) ?? null);
      toast('success', 'Gambar dihapus.');
      setToDelete(null);
    } catch (e) {
      toast('error', errorMessage(e));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeader title="Media Library" desc="Unggah dan kelola gambar untuk Hero, Services, logo, dan favicon." />
      <FormError message={error} />

      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); void handleFiles(e.dataTransfer.files); }}
        className={cn(
          'mb-6 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition',
          dragging ? 'border-accent bg-accent/5' : 'border-line2 bg-panel hover:border-accent/60',
        )}
      >
        <Upload className="text-accent" size={28} aria-hidden="true" />
        <span className="font-medium">{uploading ? `Mengunggah ${uploading} file…` : 'Seret gambar ke sini atau klik untuk memilih'}</span>
        <span className="text-sm text-dim">
          {allowed.map((t) => t.replace('image/', '').toUpperCase()).join(', ')} · maksimal {formatBytes(maxBytes)} per file
        </span>
        <input type="file" multiple accept={allowed.join(',')} className="sr-only"
          onChange={(e) => { void handleFiles(e.target.files); e.target.value = ''; }} />
      </label>

      {loading && !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64" />)}</div>
      ) : data && data.length === 0 ? (
        <Card><p className="py-6 text-center text-muted">Belum ada gambar. Unggah gambar pertama Anda di atas.</p></Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data?.map((m) => (
            <li key={m.id} className="overflow-hidden rounded-xl border border-line bg-panel">
              <a href={m.url} target="_blank" rel="noopener noreferrer" className="block bg-ink">
                <img src={m.url} alt={m.alt} loading="lazy" className="aspect-[16/10] w-full object-cover" />
              </a>
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium" title={m.originalName}>{m.originalName}</p>
                    <p className="font-mono text-xs text-dim">{formatBytes(m.size)} · {formatDate(m.createdAt, false)}</p>
                  </div>
                  {m.usedBy.length ? <Pill tone="ok">Dipakai</Pill> : <Pill tone="muted">Tidak dipakai</Pill>}
                </div>
                {m.usedBy.length > 0 && <p className="text-xs text-muted">Digunakan oleh: {m.usedBy.join(', ')}</p>}
                <div className="flex gap-2">
                  <Input aria-label={`Teks alternatif ${m.originalName}`} placeholder="Teks alternatif (alt)"
                    value={altDraft[m.id] ?? m.alt} maxLength={200} className="!py-2 text-sm"
                    onChange={(e) => setAltDraft((d) => ({ ...d, [m.id]: e.target.value }))}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void saveAlt(m); } }} />
                  <Button type="button" variant="ghost" size="sm" aria-label="Simpan teks alternatif" onClick={() => saveAlt(m)}
                    disabled={(altDraft[m.id] ?? m.alt) === m.alt}><Check size={16} /></Button>
                  <Button type="button" variant="subtle" size="sm" aria-label={`Hapus ${m.originalName}`}
                    title={m.usedBy.length ? 'Ganti referensi gambar ini terlebih dahulu' : 'Hapus'}
                    disabled={m.usedBy.length > 0} onClick={() => setToDelete(m)}>
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Hapus gambar?"
        message={<>File <strong className="text-fg">{toDelete?.originalName}</strong> akan dihapus permanen dari server.</>}
        confirmLabel="Hapus gambar"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
