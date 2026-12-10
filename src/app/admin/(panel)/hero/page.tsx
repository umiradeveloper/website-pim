'use client';

import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MediaPicker } from '@/components/admin/media-picker';
import { useToast } from '@/components/admin/toast';
import { Button, Card, Field, FormError, LoadError, Input, PageHeader, Select, Skeleton, Textarea } from '@/components/admin/ui';
import { useResource } from '@/components/admin/use-resource';
import { api, ApiError } from '@/lib/admin-api';
import type { Hero } from '@/lib/types';

const TARGETS = [
  { value: '/services', label: 'Halaman Layanan' },
  { value: '/projects', label: 'Halaman Proyek' },
  { value: '/contact', label: 'Halaman Kontak' },
  { value: '/about', label: 'Halaman Tentang Kami' },
];

const EMPTY: Hero = {
  eyebrow: '', headline: '', highlight: '', subheadline: '', description: '',
  primaryCtaLabel: 'Lihat Layanan', primaryCtaHref: '/services',
  secondaryCtaLabel: 'Hubungi Kami', secondaryCtaHref: '/contact',
  imageId: null, imageUrl: null, imageAlt: '',
};

export default function HeroPage() {
  const { data, loading, error: loadError, reload } = useResource<Hero | null>('/admin/hero');
  const [form, setForm] = useState<Hero>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ message: string; details: string[] } | null>(null);
  const toast = useToast();

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const set = <K extends keyof Hero>(k: K, v: Hero[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = form;
      const saved = await api<Hero>('/admin/hero', {
        method: 'PUT',
        json: {
          eyebrow: payload.eyebrow, headline: payload.headline, highlight: payload.highlight,
          subheadline: payload.subheadline, description: payload.description,
          primaryCtaLabel: payload.primaryCtaLabel, primaryCtaHref: payload.primaryCtaHref,
          secondaryCtaLabel: payload.secondaryCtaLabel, secondaryCtaHref: payload.secondaryCtaHref,
          imageId: payload.imageId,
        },
      });
      setForm(saved);
      toast('success', 'Hero disimpan dan sudah tampil di website.');
    } catch (err) {
      setError({ message: (err as Error).message, details: err instanceof ApiError ? err.details : [] });
    } finally {
      setSaving(false);
    }
  }

  if (loading && !data) return <Skeleton className="h-[600px]" />;
  if (loadError && !data) return <LoadError message={loadError} onRetry={reload} />;

  return (
    <form onSubmit={save}>
      <PageHeader
        title="Hero Section"
        desc="Bagian pertama yang dilihat pengunjung di beranda."
        actions={<Button type="submit" loading={saving}><Save size={16} aria-hidden="true" /> Simpan</Button>}
      />
      <div className="mb-4"><FormError message={error?.message} details={error?.details} /></div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card className="space-y-5">
          <Field id="h-eyebrow" label="Label kecil di atas judul" required count={form.eyebrow.length} max={80}>
            <Input id="h-eyebrow" value={form.eyebrow} onChange={(e) => set('eyebrow', e.target.value)} maxLength={80} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-[1.6fr_1fr]">
            <Field id="h-headline" label="Headline" required count={form.headline.length} max={160}>
              <Input id="h-headline" value={form.headline} onChange={(e) => set('headline', e.target.value)} maxLength={160} />
            </Field>
            <Field id="h-highlight" label="Kata yang disorot" hint="Ditampilkan berwarna setelah headline">
              <Input id="h-highlight" value={form.highlight} onChange={(e) => set('highlight', e.target.value)} maxLength={80} />
            </Field>
          </div>
          <Field id="h-sub" label="Subheadline" required count={form.subheadline.length} max={255}>
            <Textarea id="h-sub" value={form.subheadline} onChange={(e) => set('subheadline', e.target.value)} maxLength={255} className="min-h-[80px]" />
          </Field>
          <Field id="h-desc" label="Deskripsi singkat" required>
            <Textarea id="h-desc" value={form.description} onChange={(e) => set('description', e.target.value)} maxLength={2000} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="h-cta1" label="Tombol utama" required>
              <Input id="h-cta1" value={form.primaryCtaLabel} onChange={(e) => set('primaryCtaLabel', e.target.value)} maxLength={40} />
            </Field>
            <Field id="h-cta1h" label="Tujuan tombol utama">
              <Select id="h-cta1h" value={form.primaryCtaHref} onChange={(e) => set('primaryCtaHref', e.target.value)}>
                {TARGETS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </Select>
            </Field>
            <Field id="h-cta2" label="Tombol kedua" required>
              <Input id="h-cta2" value={form.secondaryCtaLabel} onChange={(e) => set('secondaryCtaLabel', e.target.value)} maxLength={40} />
            </Field>
            <Field id="h-cta2h" label="Tujuan tombol kedua">
              <Select id="h-cta2h" value={form.secondaryCtaHref} onChange={(e) => set('secondaryCtaHref', e.target.value)}>
                {TARGETS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </Select>
            </Field>
          </div>
          <Field id="h-img" label="Gambar hero" hint="Opsional. Tampil di belakang panel konsol pada layar lebar.">
            <MediaPicker label="Gambar hero" value={{ id: form.imageId, url: form.imageUrl }}
              onChange={(v) => setForm((f) => ({ ...f, imageId: v.id, imageUrl: v.url }))} />
          </Field>
        </Card>

        <Card className="h-fit">
          <p className="eyebrow mb-4">Pratinjau</p>
          <div className="grid-bg rounded-xl border border-line bg-ink p-6">
            <p className="font-mono text-xs text-accent">{form.eyebrow || 'Label'}</p>
            <h2 className="mt-3 text-2xl font-semibold leading-tight">
              {form.headline || 'Headline'} {form.highlight && <span className="text-gradient">{form.highlight}</span>}
            </h2>
            <p className="mt-3 text-sm text-fg/80">{form.subheadline}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-accent-ink">{form.primaryCtaLabel}</span>
              <span className="rounded-md border border-line2 px-3 py-1.5 text-xs">{form.secondaryCtaLabel}</span>
            </div>
          </div>
        </Card>
      </div>
    </form>
  );
}
