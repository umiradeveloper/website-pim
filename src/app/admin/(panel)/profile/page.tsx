'use client';

import { Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useToast } from '@/components/admin/toast';
import { Button, Card, Field, FormError, LoadError, Input, PageHeader, Skeleton, Textarea } from '@/components/admin/ui';
import { useResource } from '@/components/admin/use-resource';
import { api, ApiError } from '@/lib/admin-api';
import type { Profile } from '@/lib/types';

const EMPTY: Profile = { description: '', history: '', vision: '', missions: [''], advantages: [{ title: '', description: '' }], stats: [] };

export default function ProfilePage() {
  const { data, loading, error: loadError, reload } = useResource<Profile | null>('/admin/profile');
  const [form, setForm] = useState<Profile>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ message: string; details: string[] } | null>(null);
  const toast = useToast();

  useEffect(() => {
    if (data) setForm({ ...data, stats: data.stats ?? [] });
  }, [data]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const saved = await api<Profile>('/admin/profile', {
        method: 'PUT',
        json: {
          description: form.description,
          history: form.history,
          vision: form.vision,
          missions: form.missions.map((m) => m.trim()).filter(Boolean),
          advantages: form.advantages.filter((a) => a.title.trim() || a.description.trim()),
          stats: form.stats.filter((s) => s.value.trim() || s.label.trim()),
        },
      });
      setForm(saved);
      toast('success', 'Company Profile disimpan.');
    } catch (err) {
      setError({ message: (err as Error).message, details: err instanceof ApiError ? err.details : [] });
    } finally {
      setSaving(false);
    }
  }

  if (loading && !data) return <Skeleton className="h-[700px]" />;
  if (loadError && !data) return <LoadError message={loadError} onRetry={reload} />;

  return (
    <form onSubmit={save}>
      <PageHeader
        title="Company Profile"
        desc="Konten halaman Tentang Kami dan ringkasan di beranda. Pisahkan paragraf dengan satu baris kosong."
        actions={<Button type="submit" loading={saving}><Save size={16} aria-hidden="true" /> Simpan</Button>}
      />
      <div className="mb-4"><FormError message={error?.message} details={error?.details} /></div>

      <div className="space-y-6">
        <Card className="space-y-5">
          <Field id="p-desc" label="Deskripsi perusahaan" required>
            <Textarea id="p-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-[160px]" maxLength={5000} />
          </Field>
          <Field id="p-hist" label="Sejarah singkat" required>
            <Textarea id="p-hist" value={form.history} onChange={(e) => setForm({ ...form, history: e.target.value })} className="min-h-[130px]" maxLength={5000} />
          </Field>
          <Field id="p-vision" label="Visi" required count={form.vision.length} max={1000}>
            <Textarea id="p-vision" value={form.vision} onChange={(e) => setForm({ ...form, vision: e.target.value })} className="min-h-[80px]" maxLength={1000} />
          </Field>
        </Card>

        <Card>
          <div className="mb-1 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Angka pencapaian</h2>
            <Button type="button" variant="ghost" size="sm" disabled={form.stats.length >= 6}
              onClick={() => setForm({ ...form, stats: [...form.stats, { value: '', label: '' }] })}>
              <Plus size={16} aria-hidden="true" /> Tambah angka
            </Button>
          </div>
          <p className="mb-4 text-sm text-dim">Tampil di bawah hero beranda. Maksimal 6, contoh: 140+ / Proyek selesai.</p>
          {form.stats.length === 0 && <p className="text-sm text-dim">Belum ada angka. Bagian ini tidak tampil di website.</p>}
          <ul className="grid gap-3 md:grid-cols-2">
            {form.stats.map((st, i) => (
              <li key={i} className="flex items-center gap-2">
                <Input aria-label={`Angka ${i + 1}`} placeholder="140+" value={st.value} maxLength={20} className="!w-28 font-mono"
                  onChange={(e) => setForm({ ...form, stats: form.stats.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} />
                <Input aria-label={`Keterangan angka ${i + 1}`} placeholder="Proyek selesai" value={st.label} maxLength={60}
                  onChange={(e) => setForm({ ...form, stats: form.stats.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                <Button type="button" variant="subtle" size="sm" aria-label={`Hapus angka ${i + 1}`}
                  onClick={() => setForm({ ...form, stats: form.stats.filter((_, j) => j !== i) })}>
                  <Trash2 size={16} />
                </Button>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Misi</h2>
            <Button type="button" variant="ghost" size="sm" disabled={form.missions.length >= 10}
              onClick={() => setForm({ ...form, missions: [...form.missions, ''] })}>
              <Plus size={16} aria-hidden="true" /> Tambah misi
            </Button>
          </div>
          <ol className="space-y-3">
            {form.missions.map((m, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="w-6 shrink-0 font-mono text-sm text-dim">{i + 1}.</span>
                <Input aria-label={`Misi ${i + 1}`} value={m} maxLength={300}
                  onChange={(e) => setForm({ ...form, missions: form.missions.map((x, j) => (j === i ? e.target.value : x)) })} />
                <Button type="button" variant="subtle" size="sm" aria-label={`Hapus misi ${i + 1}`} disabled={form.missions.length <= 1}
                  onClick={() => setForm({ ...form, missions: form.missions.filter((_, j) => j !== i) })}>
                  <Trash2 size={16} />
                </Button>
              </li>
            ))}
          </ol>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Keunggulan perusahaan</h2>
            <Button type="button" variant="ghost" size="sm" disabled={form.advantages.length >= 12}
              onClick={() => setForm({ ...form, advantages: [...form.advantages, { title: '', description: '' }] })}>
              <Plus size={16} aria-hidden="true" /> Tambah keunggulan
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {form.advantages.map((a, i) => (
              <div key={i} className="space-y-3 rounded-lg border border-line bg-ink p-4">
                <div className="flex items-center gap-2">
                  <Input aria-label={`Judul keunggulan ${i + 1}`} placeholder="Judul" value={a.title} maxLength={80}
                    onChange={(e) => setForm({ ...form, advantages: form.advantages.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })} />
                  <Button type="button" variant="subtle" size="sm" aria-label={`Hapus keunggulan ${i + 1}`} disabled={form.advantages.length <= 1}
                    onClick={() => setForm({ ...form, advantages: form.advantages.filter((_, j) => j !== i) })}>
                    <Trash2 size={16} />
                  </Button>
                </div>
                <Textarea aria-label={`Deskripsi keunggulan ${i + 1}`} placeholder="Penjelasan singkat" value={a.description} maxLength={300}
                  className="min-h-[80px]"
                  onChange={(e) => setForm({ ...form, advantages: form.advantages.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)) })} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </form>
  );
}
