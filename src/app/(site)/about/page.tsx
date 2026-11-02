import { Check, Sparkles } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageBanner } from '@/components/site/page-banner';
import { getSite } from '@/lib/site';
import { paragraphs } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const { settings, profile } = await getSite();
  const description = paragraphs(profile?.description)[0]?.slice(0, 160) ?? settings.seoDescription;
  return {
    title: 'Tentang Kami',
    description,
    alternates: { canonical: '/about' },
    openGraph: { title: `Tentang ${settings.companyName}`, description, url: '/about' },
  };
}

export default async function AboutPage() {
  const { settings, profile } = await getSite();
  if (!profile) {
    return (
      <>
        <PageBanner path={[{ href: '/about', label: 'tentang-kami' }]} title={`Tentang ${settings.companyName}`} />
        <p className="wrap py-16 text-muted">Profil perusahaan sedang diperbarui.</p>
      </>
    );
  }

  return (
    <>
      <PageBanner
        path={[{ href: '/about', label: 'tentang-kami' }]}
        title={`Tentang ${settings.companyName}`}
        lead={settings.tagline || undefined}
      />

      <section className="wrap grid gap-14 py-20 lg:grid-cols-[1.25fr_1fr]">
        <div data-reveal className="prose-body max-w-prose text-[1.08rem] text-fg/90">
          <h2 className="mb-6 text-2xl font-semibold">Siapa kami</h2>
          {paragraphs(profile.description).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <aside data-reveal className="glow-card h-fit p-7">
          <div className="relative z-10">
            <p className="eyebrow !text-signal">Sejarah singkat</p>
            <div className="prose-body mt-4 space-y-0 text-muted">
              {paragraphs(profile.history).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </aside>
      </section>

      <section className="border-y border-line bg-panel/40">
        <div className="wrap grid gap-10 py-20 lg:grid-cols-2">
          <div data-reveal>
            <p className="eyebrow">Visi</p>
            <p className="mt-5 font-display text-2xl font-medium leading-snug text-fg sm:text-3xl">
              {profile.vision}
            </p>
          </div>
          <div data-reveal style={{ ['--d' as string]: '120ms' } as React.CSSProperties}>
            <p className="eyebrow">Misi</p>
            <ul className="mt-5 space-y-4">
              {profile.missions.map((m) => (
                <li key={m} className="flex gap-3">
                  <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-accent/40 bg-accent/10 text-accent">
                    <Check size={14} aria-hidden="true" />
                  </span>
                  <span className="text-fg/90">{m}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap py-20">
        <div data-reveal>
          <p className="eyebrow">Keunggulan</p>
          <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">Mengapa memilih kami</h2>
        </div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {profile.advantages.map((a, i) => (
            <li key={a.title} data-reveal style={{ ['--d' as string]: `${(i % 4) * 90}ms` } as React.CSSProperties} className="glow-card p-6">
              <Sparkles className="relative z-10 h-6 w-6 text-signal" aria-hidden="true" />
              <h3 className="relative z-10 mt-4 text-lg font-semibold">{a.title}</h3>
              <p className="relative z-10 mt-2 text-[0.96rem] text-muted">{a.description}</p>
            </li>
          ))}
        </ul>
        <div className="mt-14 flex flex-wrap gap-3">
          <Link href="/services" className="btn-primary">Lihat layanan kami</Link>
          <Link href="/contact" className="btn-ghost">Hubungi kami</Link>
        </div>
      </section>
    </>
  );
}
