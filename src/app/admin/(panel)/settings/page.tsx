'use client';

import { ExternalLink, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MediaPicker } from '@/components/admin/media-picker';
import { useToast } from '@/components/admin/toast';
import { Button, Card, Field, FormError, LoadError, Input, PageHeader, Skeleton, Textarea } from '@/components/admin/ui';
import { useResource } from '@/components/admin/use-resource';
import { api, ApiError } from '@/lib/admin-api';
import type { Settings } from '@/lib/types';
import { waLink } from '@/lib/utils';

type Form = Omit<Settings, 'logoUrl' | 'faviconUrl'> & { logoUrl: string | null; faviconUrl: string | null };

const isHttps = (v: string) => {
  if (!v) return true;
  try {
    return new URL(v).protocol === 'https:';
  } catch {
    return false;
  }
};

export default function SettingsPage() {
  const { data, loading, error: loadError, reload } = useResource<Settings>('/admin/settings');
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ message: string; details: string[] } | null>(null);
  const toast = useToast();

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  if (loadError && !data) return <LoadError message={loadError} onRetry={reload} />;
  if (loading || !form) return <Skeleton className="h-[900px]" />;

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  const urlFields: { key: keyof Form; label: string }[] = [
    { key: 'linkedinUrl', label: 'LinkedIn' },
    { key: 'instagramUrl', label: 'Instagram' },
    { key: 'facebookUrl', label: 'Facebook' },
    { key: 'youtubeUrl', label: 'YouTube' },
  ];
  const badUrls = [...urlFields, { key: 'mapsUrl' as keyof Form, label: 'Link peta' }].filter((f) => !isHttps(String(form[f.key] ?? '')));
  const wa = waLink(form.whatsappNumber, form.whatsappMessage);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (badUrls.length) {
      setError({ message: `Periksa link: ${badUrls.map((b) => b.label).join(', ')}. Gunakan alamat lengkap diawali https://`, details: [] });
      return;
    }
    setSaving(true);
    setError(null);
    const { logoUrl: _l, faviconUrl: _f, ...payload } = form;
    void _l;
    void _f;
    try {
      const saved = await api<Settings>('/admin/settings', { method: 'PUT', json: payload });
      setForm(saved);
      toast('success', 'Pengaturan disimpan dan sudah tampil di website.');
    } catch (err) {
      setError({ message: (err as Error).message, details: err instanceof ApiError ? err.details : [] });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save}>
      <PageHeader
        title="Website Settings"
        desc="Identitas perusahaan, kontak, media sosial, footer, SEO default, dan kebijakan privasi."
        actions={<Button type="submit" loading={saving}><Save size={16} aria-hidden="true" /> Simpan</Button>}
      />
      <div className="mb-4"><FormError message={error?.message} details={error?.details} /></div>

      <div className="space-y-6">
        <Card className="grid gap-5 md:grid-cols-2">
          <h2 className="text-lg font-semibold md:col-span-2">Identitas</h2>
          <Field id="st-name" label="Nama perusahaan" required>
            <Input id="st-name" value={form.companyName} maxLength={120} onChange={(e) => set('companyName', e.target.value)} />
          </Field>
          <Field id="st-tag" label="Tagline" count={form.tagline.length} max={160}>
            <Input id="st-tag" value={form.tagline} maxLength={160} onChange={(e) => set('tagline', e.target.value)} />
          </Field>
          <Field id="st-logo" label="Logo" hint="Disarankan PNG/WEBP transparan, tinggi minimal 72px.">
            <MediaPicker label="Logo" value={{ id: form.logoMediaId, url: form.logoUrl }}
              onChange={(v) => setForm((f) => (f ? { ...f, logoMediaId: v.id, logoUrl: v.url } : f))} />
          </Field>
          <Field id="st-fav" label="Favicon" hint="Gambar persegi, minimal 48×48 px.">
            <MediaPicker label="Favicon" value={{ id: form.faviconMediaId, url: form.faviconUrl }}
              onChange={(v) => setForm((f) => (f ? { ...f, faviconMediaId: v.id, faviconUrl: v.url } : f))} />
          </Field>
        </Card>

        <Card className="grid gap-5 md:grid-cols-2">
          <h2 className="text-lg font-semibold md:col-span-2">Kontak</h2>
          <Field id="st-email" label="Email" required>
            <Input id="st-email" type="email" value={form.email} maxLength={191} onChange={(e) => set('email', e.target.value)} />
          </Field>
          <Field id="st-phone" label="Nomor telepon" required>
            <Input id="st-phone" type="tel" value={form.phone} maxLength={30} onChange={(e) => set('phone', e.target.value)} />
          </Field>
          <div className="md:col-span-2">
            <Field id="st-addr" label="Alamat" required>
              <Textarea id="st-addr" value={form.address} maxLength={500} className="min-h-[90px]" onChange={(e) => set('address', e.target.value)} />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field id="st-maps" label="Link Google Maps" hint="Opsional, diawali https://">
              <Input id="st-maps" type="url" value={form.mapsUrl} aria-invalid={!isHttps(form.mapsUrl)} onChange={(e) => set('mapsUrl', e.target.value)} />
            </Field>
          </div>
          <Field id="st-wa" label="Nomor WhatsApp" hint="Format internasional tanpa +, contoh 6281234567890.">
            <Input id="st-wa" inputMode="numeric" value={form.whatsappNumber} maxLength={16}
              onChange={(e) => set('whatsappNumber', e.target.value.replace(/\D/g, ''))} />
          </Field>
          <Field id="st-wam" label="Pesan awal WhatsApp">
            <Input id="st-wam" value={form.whatsappMessage} maxLength={300} onChange={(e) => set('whatsappMessage', e.target.value)} />
          </Field>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline md:col-span-2">
              Uji tautan WhatsApp <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </Card>

        <Card className="grid gap-5 md:grid-cols-2">
          <h2 className="text-lg font-semibold md:col-span-2">Media sosial</h2>
          {urlFields.map((f) => (
            <Field key={f.key} id={`st-${f.key}`} label={f.label} hint="Kosongkan bila tidak dipakai.">
              <Input id={`st-${f.key}`} type="url" placeholder="https://" value={String(form[f.key] ?? '')}
                aria-invalid={!isHttps(String(form[f.key] ?? ''))}
                onChange={(e) => set(f.key, e.target.value as never)} />
            </Field>
          ))}
        </Card>

        <Card className="grid gap-5">
          <h2 className="text-lg font-semibold">Footer & SEO default</h2>
          <Field id="st-footer" label="Teks footer" count={form.footerText.length} max={300}>
            <Textarea id="st-footer" value={form.footerText} maxLength={300} className="min-h-[70px]" onChange={(e) => set('footerText', e.target.value)} />
          </Field>
          <Field id="st-seot" label="Judul SEO default" required count={form.seoTitle.length} max={70}>
            <Input id="st-seot" value={form.seoTitle} maxLength={70} onChange={(e) => set('seoTitle', e.target.value)} />
          </Field>
          <Field id="st-seod" label="Meta description default" required count={form.seoDescription.length} max={160}>
            <Textarea id="st-seod" value={form.seoDescription} maxLength={160} className="min-h-[70px]" onChange={(e) => set('seoDescription', e.target.value)} />
          </Field>
        </Card>

        <Card>
          <Field id="st-privacy" label="Kebijakan privasi" required
            hint="Format sederhana: baris diawali ## menjadi judul bagian, baris diawali - menjadi daftar. Pisahkan blok dengan baris kosong.">
            <Textarea id="st-privacy" value={form.privacyPolicy} maxLength={20000} className="min-h-[320px] font-mono text-sm"
              onChange={(e) => set('privacyPolicy', e.target.value)} />
          </Field>
        </Card>
      </div>
    </form>
  );
}
