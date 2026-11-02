'use client';

import { ImageIcon, ImagePlus, Trash2, Upload } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '@/lib/admin-api';
import type { MediaItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Modal } from './modal';
import { useToast } from './toast';
import { Button } from './ui';

/** Upload satu file ke Media Library. Validasi utama tetap di backend. */
export async function uploadMedia(file: File, alt = ''): Promise<MediaItem> {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('alt', alt);
  return api<MediaItem>('/admin/media', { method: 'POST', body: fd });
}

export function MediaPicker({
  value,
  onChange,
  label = 'Gambar',
}: {
  value: { id: number | null; url: string | null };
  onChange: (v: { id: number | null; url: string | null }) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [uploading, setUploading] = useState(false);
  const toast = useToast();

  const load = useCallback(async () => {
    try {
      setItems(await api<MediaItem[]>('/admin/media'));
    } catch (e) {
      toast('error', errorMessage(e));
    }
  }, [toast]);

  useEffect(() => {
    if (open && !items) void load();
  }, [open, items, load]);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const m = await uploadMedia(file);
      setItems((all) => [m, ...(all ?? [])]);
      onChange({ id: m.id, url: m.url });
      setOpen(false);
      toast('success', 'Gambar diunggah dan dipilih.');
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex h-24 w-36 items-center justify-center overflow-hidden rounded-lg border border-line2 bg-ink">
          {value.url ? (
            <img src={value.url} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon className="text-dim" size={28} aria-hidden="true" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(true)}>
            <ImagePlus size={16} aria-hidden="true" /> {value.id ? 'Ganti' : 'Pilih'} {label.toLowerCase()}
          </Button>
          {value.id && (
            <Button type="button" variant="subtle" size="sm" onClick={() => onChange({ id: null, url: null })}>
              <Trash2 size={16} aria-hidden="true" /> Lepas
            </Button>
          )}
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={`Pilih ${label.toLowerCase()}`} wide>
        <label className="mb-5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-line2 bg-ink px-4 py-6 text-sm text-muted transition hover:border-accent hover:text-fg">
          <Upload size={18} aria-hidden="true" />
          {uploading ? 'Mengunggah…' : 'Unggah gambar baru (JPG, PNG, WEBP)'}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFile} disabled={uploading} />
        </label>
        {!items ? (
          <p className="text-sm text-dim">Memuat media…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-dim">Belum ada gambar di Media Library.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {items.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => {
                    onChange({ id: m.id, url: m.url });
                    setOpen(false);
                  }}
                  className={cn(
                    'block w-full overflow-hidden rounded-lg border-2 text-left transition',
                    value.id === m.id ? 'border-accent' : 'border-transparent hover:border-line2',
                  )}
                >
                  <img src={m.url} alt={m.alt} className="aspect-[4/3] w-full bg-ink object-cover" loading="lazy" />
                  <span className="block truncate bg-panel2 px-2 py-1.5 text-xs text-muted">{m.originalName}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </div>
  );
}
