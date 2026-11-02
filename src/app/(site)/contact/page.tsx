import { Mail, MapPin, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { ContactForm } from '@/components/site/contact-form';
import { CopyButton } from '@/components/site/copy-button';
import { PageBanner } from '@/components/site/page-banner';
import { WhatsAppButton } from '@/components/site/whatsapp-button';
import { getSite } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Kontak',
  description: 'Hubungi kami melalui formulir, email, telepon, atau WhatsApp untuk konsultasi kebutuhan sistem Anda.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const { settings } = await getSite();
  const items = [
    { icon: Mail, label: 'Email', value: settings.email, href: `mailto:${settings.email}` },
    { icon: Phone, label: 'Telepon', value: settings.phone, href: `tel:${settings.phone.replace(/[^\d+]/g, '')}` },
  ];

  return (
    <>
      <PageBanner
        path={[{ href: '/contact', label: 'kontak' }]}
        title="Hubungi kami"
        lead="Isi formulir di bawah atau hubungi kami langsung. Semua kolom bertanda * wajib diisi."
      />
      <section className="wrap grid gap-10 py-20 lg:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0">
          <ContactForm />
        </div>

        <aside className="space-y-4">
          {items.map(({ icon: Icon, label, value, href }) => (
            <div key={label} className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Icon size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-dim">{label}</p>
                <a href={href} className="block break-words font-medium hover:text-accent">{value}</a>
              </div>
              <CopyButton value={value} label={label} />
            </div>
          ))}

          <div className="flex gap-4 rounded-2xl border border-line bg-panel p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <MapPin size={20} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm text-dim">Alamat kantor</p>
              <address className="whitespace-pre-line font-medium not-italic">{settings.address}</address>
              {settings.mapsUrl && (
                <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-accent hover:underline">
                  Buka di peta
                </a>
              )}
            </div>
          </div>

          {settings.whatsappNumber && (
            <div className="rounded-2xl border border-[#25D366]/30 bg-[#25D366]/[0.06] p-5">
              <p className="font-medium">Butuh jawaban cepat?</p>
              <p className="mt-1 text-sm text-muted">Chat langsung dengan tim kami melalui WhatsApp.</p>
              <div className="mt-4">
                <WhatsAppButton number={settings.whatsappNumber} message={settings.whatsappMessage} />
              </div>
            </div>
          )}
        </aside>
      </section>
    </>
  );
}
