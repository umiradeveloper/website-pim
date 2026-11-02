import { ArrowLeft, ArrowRight, Clock, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DivisionBadge } from '@/components/site/division-badge';
import { ServiceIcon } from '@/components/site/service-icon';
import { DIVISIONS } from '@/lib/divisions';
import { WhatsAppButton } from '@/components/site/whatsapp-button';
import { getService, getServices, getSite } from '@/lib/site';
import { paragraphs } from '@/lib/utils';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return { title: 'Layanan tidak ditemukan', robots: { index: false } };
  const title = service.metaTitle || service.name;
  const description = service.metaDescription || service.shortDescription;
  return {
    title,
    description,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      title,
      description,
      url: `/services/${service.slug}`,
      images: service.imageUrl ? [{ url: service.imageUrl, alt: service.imageAlt || service.name }] : undefined,
    },
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const [service, all, { settings }] = await Promise.all([getService(slug), getServices(), getSite()]);
  if (!service) notFound();
  const others = [
    ...all.filter((s) => s.id !== service.id && s.division === service.division),
    ...all.filter((s) => s.division !== service.division),
  ].slice(0, 5);
  const d = DIVISIONS[service.division];
  const build = service.division === 'CONSTRUCTION';

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_30%,#000_20%,transparent_75%)]" />
        <div className="wrap relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <nav aria-label="Breadcrumb" className="font-mono text-sm text-dim">
              <ol className="flex flex-wrap items-center gap-1">
                <li><Link href="/" className="hover:text-accent">~</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link href="/services" className="hover:text-accent">layanan</Link></li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="truncate text-accent">{service.slug}</li>
              </ol>
            </nav>
            <div className="mt-5"><DivisionBadge division={service.division} /></div>
            <h1 className="mt-4 animate-fade-up text-4xl font-bold sm:text-5xl">{service.name}</h1>
            <p className="mt-5 max-w-prose animate-fade-up text-lg text-muted [animation-delay:120ms]">
              {service.shortDescription}
            </p>
            <div className="mt-8 flex animate-fade-up flex-wrap gap-3 [animation-delay:200ms]">
              <Link href="/contact" className="btn-primary">
                Konsultasikan layanan ini <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <WhatsAppButton
                number={settings.whatsappNumber}
                message={`Halo, saya tertarik dengan layanan ${service.name}.`}
              />
            </div>
          </div>

          {/* Visual orbit: ikon layanan dikelilingi cincin berputar */}
          <div className="relative mx-auto aspect-square w-full max-w-[340px]" aria-hidden="true">
            <div className={`absolute inset-0 animate-orbit rounded-full border border-dashed ${build ? 'border-signal/40' : 'border-tech/40'}`}>
              <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_16px_#D4A64A]" />
            </div>
            <div className="absolute inset-[16%] animate-orbit-rev rounded-full border border-signal/30">
              <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-signal shadow-[0_0_12px_#FFB547]" />
            </div>
            <div className="absolute inset-[32%] flex items-center justify-center rounded-3xl border border-accent/40 bg-panel shadow-[0_0_60px_-10px_#D4A64A66]">
              <ServiceIcon name={service.icon} className={`h-1/2 w-1/2 ${d.text}`} />
            </div>
          </div>
        </div>
      </section>

      <section className="wrap grid gap-12 py-20 lg:grid-cols-[1.5fr_1fr]">
        <article className="min-w-0">
          {service.imageUrl && (
            <img
              src={service.imageUrl}
              alt={service.imageAlt || service.name}
              width={1200}
              height={675}
              loading="lazy"
              className="mb-10 aspect-video w-full rounded-2xl border border-line object-cover"
            />
          )}
          <h2 className="text-2xl font-semibold">Tentang layanan ini</h2>
          <div className="prose-body mt-5 max-w-prose text-[1.06rem] text-fg/90">
            {paragraphs(service.description).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <Link href="/services" className="mt-10 inline-flex items-center gap-2 text-muted hover:text-accent">
            <ArrowLeft size={18} aria-hidden="true" /> Kembali ke semua layanan
          </Link>
        </article>

        <aside className="space-y-5">
          <div className="glow-card p-6">
            <div className="relative z-10 space-y-4">
              <h2 className="text-lg font-semibold">Siap memulai?</h2>
              <p className="flex gap-3 text-[0.96rem] text-muted">
                <Clock size={20} className="shrink-0 text-accent" aria-hidden="true" />
                Balasan dalam 1×24 jam kerja.
              </p>
              <p className="flex gap-3 text-[0.96rem] text-muted">
                <ShieldCheck size={20} className="shrink-0 text-ok" aria-hidden="true" />
                Data yang Anda kirim dijaga kerahasiaannya.
              </p>
              <Link href="/contact" className="btn-primary w-full">Kirim pesan</Link>
            </div>
          </div>

          {others.length > 0 && (
            <div className="rounded-2xl border border-line p-6">
              <h2 className="eyebrow !text-dim">Layanan lainnya</h2>
              <ul className="mt-4 divide-y divide-line">
                {others.map((o) => (
                  <li key={o.id}>
                    <Link href={`/services/${o.slug}`} className="group flex items-center gap-3 py-3 text-[0.97rem]">
                      <ServiceIcon name={o.icon} className={`h-5 w-5 shrink-0 ${DIVISIONS[o.division].text}`} />
                      <span className="flex-1 text-muted group-hover:text-fg">{o.name}</span>
                      <ArrowRight size={16} className="text-dim transition group-hover:translate-x-1 group-hover:text-accent" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </section>
    </>
  );
}
