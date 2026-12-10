'use client';

import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SERVICE_ICON_MAP, ServiceIcon } from '@/components/site/service-icon';
import { api, ApiError } from '@/lib/admin-api';
import type { Division, PublishStatus, Service } from '@/lib/types';
import { DIVISION_LIST } from '@/lib/divisions';
import { cn } from '@/lib/utils';
import { MediaPicker } from './media-picker';
import { useToast } from './toast';
import { Button, Card, Field, FormError, Input, PageHeader, Switch, Textarea } from './ui';

type FormState = {
  name: string;
  slug: string;
  division: Division;
  shortDescription: string;
  description: string;
  icon: string;
  imageId: number | null;
  imageUrl: string | null;
  status: PublishStatus;
  isActive: boolean;
  sortOrder: number;
  metaTitle: string;
  metaDescription: string;
};

const slugify = (s: string) =>
  s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 140);

const fromService = (s?: Service | null): FormState => ({
  name: s?.name ?? '',
  slug: s?.slug ?? '',
  division: s?.division ?? 'CONSTRUCTION',
  shortDescription: s?.shortDescription ?? '',
  description: s?.description ?? '',
  icon: s?.icon ?? 'web',
  imageId: s?.imageId ?? null,
  imageUrl: s?.imageUrl ?? null,
  status: s?.status ?? 'DRAFT',
  isActive: s?.isActive ?? true,
  sortOrder: s?.sortOrder ?? 100,
  metaTitle: s?.metaTitle ?? '',
  metaDescription: s?.metaDescription ?? '',
});

export function ServiceForm({ service }: { service?: Service | null }) {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState<FormState>(fromService(service));
  const [slugTouched, setSlugTouched] = useState(Boolean(service));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ message: string; details: string[] } | null>(null);
  const isEdit = Boolean(service);

  useEffect(() => {
    if (service) setForm(fromService(service));
  }, [service]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const { imageUrl: _drop, ...rest } = form;
    void _drop;
    try {
      const saved = await api<Service>(isEdit ? `/admin/services/${service!.id}` : '/admin/services', {
        method: isEdit ? 'PUT' : 'POST',
        json: { ...rest, sortOrder: Number(rest.sortOrder) || 0 },
      });
      toast('success', isEdit ? 'Perubahan layanan disimpan.' : 'Layanan baru dibuat.');
      if (!isEdit) router.replace(`/admin/services/${saved.id}`);
      else setForm(fromService(saved));
    } catch (err) {
      setError({ message: (err as Error).message, details: err instanceof ApiError ? err.details : [] });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  const live = form.status === 'PUBLISHED' && form.isActive;
  const metaTitle = form.metaTitle || form.name || 'Judul layanan';
  const metaDesc = form.metaDescription || form.shortDescription || 'Deskripsi singkat layanan akan tampil di sini.';

  return (
    <form onSubmit={save}>
      <Link href="/admin/services" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft size={16} aria-hidden="true" /> Semua layanan
      </Link>
      <PageHeader
        title={isEdit ? `Edit: ${service!.name}` : 'Tambah layanan'}
        actions={<Button type="submit" loading={saving}><Save size={16} aria-hidden="true" /> Simpan</Button>}
      />
      <div className="mb-4"><FormError message={error?.message} details={error?.details} /></div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card className="space-y-5">
            <Field id="s-name" label="Nama layanan" required count={form.name.length} max={120}>
              <Input id="s-name" value={form.name} maxLength={120}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm((f) => ({ ...f, name, slug: slugTouched ? f.slug : slugify(name) }));
                }} />
            </Field>
            <Field id="s-slug" label="Slug (alamat URL)" hint="Huruf kecil, angka, dan tanda hubung. Harus unik.">
              <div className="flex items-center overflow-hidden rounded-lg border border-line2 bg-ink focus-within:border-accent">
                <span className="border-r border-line2 px-3 py-2.5 font-mono text-sm text-dim">/services/</span>
                <input id="s-slug" value={form.slug} maxLength={140}
                  className="w-full bg-transparent px-3 py-2.5 font-mono text-sm text-fg focus:outline-none"
                  onChange={(e) => {
                    setSlugTouched(true);
                    set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                  }} />
              </div>
            </Field>
            <Field id="s-short" label="Deskripsi singkat" required count={form.shortDescription.length} max={300}
              hint="Tampil di kartu layanan dan sebagai meta description bawaan.">
              <Textarea id="s-short" value={form.shortDescription} maxLength={300} className="min-h-[80px]"
                onChange={(e) => set('shortDescription', e.target.value)} />
            </Field>
            <Field id="s-desc" label="Deskripsi lengkap" required hint="Pisahkan paragraf dengan satu baris kosong.">
              <Textarea id="s-desc" value={form.description} maxLength={20000} className="min-h-[240px]"
                onChange={(e) => set('description', e.target.value)} />
            </Field>
          </Card>

          <Card className="space-y-5">
            <h2 className="text-lg font-semibold">SEO</h2>
            <Field id="s-mt" label="Meta title" count={form.metaTitle.length} max={70} hint="Kosongkan untuk memakai nama layanan.">
              <Input id="s-mt" value={form.metaTitle} maxLength={70} onChange={(e) => set('metaTitle', e.target.value)} />
            </Field>
            <Field id="s-md" label="Meta description" count={form.metaDescription.length} max={160} hint="Kosongkan untuk memakai deskripsi singkat.">
              <Textarea id="s-md" value={form.metaDescription} maxLength={160} className="min-h-[70px]" onChange={(e) => set('metaDescription', e.target.value)} />
            </Field>
            <div className="rounded-lg border border-line bg-ink p-4">
              <p className="text-xs text-dim">Pratinjau hasil pencarian</p>
              <p className="mt-2 truncate text-[1.05rem] text-[#8ab4f8]">{metaTitle}</p>
              <p className="truncate font-mono text-xs text-ok/80">/services/{form.slug || 'slug-layanan'}</p>
              <p className="mt-1 line-clamp-2 text-sm text-muted">{metaDesc}</p>
            </div>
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
                    <input type="radio" name="division" value={d.key} checked={form.division === d.key} onChange={() => setForm((f) => ({ ...f, division: d.key, icon: SERVICE_ICON_MAP[f.icon]?.division === d.key ? f.icon : d.key === 'CONSTRUCTION' ? 'building' : 'web' }))} className="sr-only" />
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
                    form.status === st ? 'border-accent bg-accent/10 text-fg' : 'border-line2 text-muted hover:border-line2',
                  )}>
                    <input type="radio" name="status" value={st} checked={form.status === st} onChange={() => set('status', st)} className="sr-only" />
                    {st === 'DRAFT' ? 'Draft' : 'Published'}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="s-active" className="text-sm font-medium">Layanan aktif</label>
              <Switch id="s-active" checked={form.isActive} onChange={(v) => set('isActive', v)} label="Layanan aktif" />
            </div>
            <Field id="s-order" label="Urutan tampil" hint="Angka kecil tampil lebih dulu.">
              <Input id="s-order" type="number" min={0} value={form.sortOrder} onChange={(e) => set('sortOrder', Number(e.target.value))} />
            </Field>
            <p className={cn('rounded-lg border px-3 py-2 text-sm', live ? 'border-ok/40 bg-ok/10 text-ok' : 'border-signal/40 bg-signal/10 text-signal')}>
              {live ? '● Akan tampil di website publik.' : 'Tidak tampil di website (harus Published dan Aktif).'}
            </p>
          </Card>

          <Card className="space-y-5">
            <h2 className="text-lg font-semibold">Visual</h2>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Ikon</legend>
              <div className="grid grid-cols-4 gap-2">
                {Object.entries(SERVICE_ICON_MAP).filter(([, v]) => v.division === form.division).map(([key, { label }]) => (
                  <label key={key} title={label} className={cn(
                    'flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-2.5 text-[0.7rem] transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-panel',
                    form.icon === key ? 'border-accent bg-accent/10 text-accent' : 'border-line2 text-dim hover:text-fg',
                  )}>
                    <input type="radio" name="icon" value={key} checked={form.icon === key} onChange={() => set('icon', key)} className="sr-only" />
                    <ServiceIcon name={key} className="h-5 w-5" />
                    <span className="truncate">{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Field id="s-img" label="Gambar layanan" hint="Opsional. Tampil di halaman detail layanan.">
              <MediaPicker label="Gambar layanan" value={{ id: form.imageId, url: form.imageUrl }}
                onChange={(v) => setForm((f) => ({ ...f, imageId: v.id, imageUrl: v.url }))} />
            </Field>
          </Card>
        </div>
      </div>
    </form>
  );
}
