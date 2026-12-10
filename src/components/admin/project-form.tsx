'use client';

import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/admin-api';
import { DIVISION_LIST } from '@/lib/divisions';
import type { Division, Project, PublishStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { MediaPicker } from './media-picker';
import { useToast } from './toast';
import { Button, Card, Field, FormError, Input, PageHeader, Switch, Textarea } from './ui';

type FormState = {
  name: string;
  slug: string;
  division: Division;
  client: string;
  location: string;
  year: number;
  contractValue: string;
  summary: string;
  description: string;
  imageId: number | null;
  imageUrl: string | null;
  status: PublishStatus;
  isFeatured: boolean;
  sortOrder: number;
  metaTitle: string;
  metaDescription: string;
};

const slugify = (s: string) =>
  s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 180);

const fromProject = (p?: Project | null): FormState => ({
  name: p?.name ?? '',
  slug: p?.slug ?? '',
  division: p?.division ?? 'CONSTRUCTION',
  client: p?.client ?? '',
  location: p?.location ?? '',
  year: p?.year ?? new Date().getFullYear(),
  contractValue: p?.contractValue ?? '',
  summary: p?.summary ?? '',
  description: p?.description ?? '',
  imageId: p?.imageId ?? null,
  imageUrl: p?.imageUrl ?? null,
  status: p?.status ?? 'DRAFT',
  isFeatured: p?.isFeatured ?? false,
  sortOrder: p?.sortOrder ?? 100,
  metaTitle: p?.metaTitle ?? '',
  metaDescription: p?.metaDescription ?? '',
});

export function ProjectForm({ project }: { project?: Project | null }) {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState<FormState>(fromProject(project));
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ message: string; details: string[] } | null>(null);
  const isEdit = Boolean(project);

  useEffect(() => {
    if (project) setForm(fromProject(project));
  }, [project]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const { imageUrl: _drop, ...rest } = form;
    void _drop;
    try {
      const saved = await api<Project>(isEdit ? `/admin/projects/${project!.id}` : '/admin/projects', {
        method: isEdit ? 'PUT' : 'POST',
        json: { ...rest, year: Number(rest.year) || 0, sortOrder: Number(rest.sortOrder) || 0 },
      });
      toast('success', isEdit ? 'Perubahan proyek disimpan.' : 'Proyek baru dibuat.');
      if (!isEdit) router.replace(`/admin/projects/${saved.id}`);
      else setForm(fromProject(saved));
    } catch (err) {
      setError({ message: (err as Error).message, details: err instanceof ApiError ? err.details : [] });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  const live = form.status === 'PUBLISHED';

  return (
    <form onSubmit={save}>
      <Link href="/admin/projects" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft size={16} aria-hidden="true" /> Semua proyek
      </Link>
      <PageHeader
        title={isEdit ? `Edit: ${project!.name}` : 'Tambah proyek'}
        actions={<Button type="submit" loading={saving}><Save size={16} aria-hidden="true" /> Simpan</Button>}
      />
      <div className="mb-4"><FormError message={error?.message} details={error?.details} /></div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card className="space-y-5">
            <Field id="p-name" label="Nama proyek" required count={form.name.length} max={160}>
              <Input id="p-name" value={form.name} maxLength={160}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm((f) => ({ ...f, name, slug: slugTouched ? f.slug : slugify(name) }));
                }} />
            </Field>
            <Field id="p-slug" label="Slug (alamat URL)" hint="Huruf kecil, angka, dan tanda hubung. Harus unik.">
              <div className="flex items-center overflow-hidden rounded-lg border border-line2 bg-ink focus-within:border-accent">
                <span className="border-r border-line2 px-3 py-2.5 font-mono text-sm text-dim">/projects/</span>
                <input id="p-slug" value={form.slug} maxLength={180}
                  className="w-full bg-transparent px-3 py-2.5 font-mono text-sm text-fg focus:outline-none"
                  onChange={(e) => {
                    setSlugTouched(true);
                    set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                  }} />
              </div>
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="p-client" label="Klien" required hint="Boleh disamarkan, mis. 'Perusahaan logistik nasional'.">
                <Input id="p-client" value={form.client} maxLength={160} onChange={(e) => set('client', e.target.value)} />
              </Field>
              <Field id="p-location" label="Lokasi" required>
                <Input id="p-location" value={form.location} maxLength={160} placeholder="Bekasi, Jawa Barat" onChange={(e) => set('location', e.target.value)} />
              </Field>
              <Field id="p-year" label="Tahun selesai" required>
                <Input id="p-year" type="number" min={1980} max={2100} value={form.year} onChange={(e) => set('year', Number(e.target.value))} />
              </Field>
              <Field id="p-value" label="Nilai kontrak" hint="Opsional. Kosongkan bila tidak ingin ditampilkan.">
                <Input id="p-value" value={form.contractValue} maxLength={60} placeholder="Rp 12,5 M" onChange={(e) => set('contractValue', e.target.value)} />
              </Field>
            </div>
            <Field id="p-summary" label="Ringkasan" required count={form.summary.length} max={300} hint="Tampil di kartu proyek.">
              <Textarea id="p-summary" value={form.summary} maxLength={300} className="min-h-[80px]" onChange={(e) => set('summary', e.target.value)} />
            </Field>
            <Field id="p-desc" label="Lingkup pekerjaan" required hint="Pisahkan paragraf dengan satu baris kosong.">
              <Textarea id="p-desc" value={form.description} maxLength={20000} className="min-h-[220px]" onChange={(e) => set('description', e.target.value)} />
            </Field>
          </Card>

          <Card className="space-y-5">
            <h2 className="text-lg font-semibold">SEO</h2>
            <Field id="p-mt" label="Meta title" count={form.metaTitle.length} max={70} hint="Kosongkan untuk memakai nama proyek.">
              <Input id="p-mt" value={form.metaTitle} maxLength={70} onChange={(e) => set('metaTitle', e.target.value)} />
            </Field>
            <Field id="p-md" label="Meta description" count={form.metaDescription.length} max={160} hint="Kosongkan untuk memakai ringkasan.">
              <Textarea id="p-md" value={form.metaDescription} maxLength={160} className="min-h-[70px]" onChange={(e) => set('metaDescription', e.target.value)} />
            </Field>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="space-y-5">
            <h2 className="text-lg font-semibold">Publikasi</h2>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Divisi <span className="text-bad" aria-hidden="true">*</span></legend>
              <div className="grid grid-cols-2 gap-2">
                {DIVISION_LIST.map((d) => (
                  <label key={d.key} className={cn(
                    'flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 text-sm font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-panel',
                    form.division === d.key ? d.chip : 'border-line2 text-muted',
                  )}>
                    <input type="radio" name="division" value={d.key} checked={form.division === d.key} onChange={() => set('division', d.key)} className="sr-only" />
                    {d.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Status</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['DRAFT', 'PUBLISHED'] as const).map((st) => (
                  <label key={st} className={cn(
                    'flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 text-sm font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-panel',
                    form.status === st ? 'border-accent bg-accent/10 text-fg' : 'border-line2 text-muted',
                  )}>
                    <input type="radio" name="status" value={st} checked={form.status === st} onChange={() => set('status', st)} className="sr-only" />
                    {st === 'DRAFT' ? 'Draft' : 'Published'}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="p-featured" className="text-sm font-medium">
                Tampilkan di beranda
                <span className="block text-xs font-normal text-dim">Maksimal 3 proyek unggulan yang tampil.</span>
              </label>
              <Switch id="p-featured" checked={form.isFeatured} onChange={(v) => set('isFeatured', v)} label="Tampilkan di beranda" />
            </div>
            <Field id="p-order" label="Urutan tampil" hint="Angka kecil tampil lebih dulu.">
              <Input id="p-order" type="number" min={0} value={form.sortOrder} onChange={(e) => set('sortOrder', Number(e.target.value))} />
            </Field>
            <p className={cn('rounded-lg border px-3 py-2 text-sm', live ? 'border-ok/40 bg-ok/10 text-ok' : 'border-signal/40 bg-signal/10 text-signal')}>
              {live ? '● Tampil di halaman Proyek.' : 'Draft: belum tampil di website.'}
            </p>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-lg font-semibold">Foto proyek</h2>
            <p className="text-sm text-dim">Disarankan foto lanskap 16:10. Tanpa foto, kartu menampilkan gambar blueprint.</p>
            <MediaPicker label="Foto proyek" value={{ id: form.imageId, url: form.imageUrl }}
              onChange={(v) => setForm((f) => ({ ...f, imageId: v.id, imageUrl: v.url }))} />
          </Card>
        </div>
      </div>
    </form>
  );
}
