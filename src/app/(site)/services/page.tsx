import type { Metadata } from 'next';
import Link from 'next/link';
import { DivisionTabs } from '@/components/site/division-tabs';
import { PageBanner } from '@/components/site/page-banner';
import { ServiceCard } from '@/components/site/service-card';
import { DivisionIcon } from '@/components/site/service-icon';
import { DIVISION_LIST, DIVISIONS, divisionFromSlug } from '@/lib/divisions';
import { getServices } from '@/lib/site';
import { cn } from '@/lib/utils';

type Props = { searchParams: Promise<{ divisi?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const division = divisionFromSlug((await searchParams).divisi);
  return {
    title: division ? `Layanan ${DIVISIONS[division].label}` : 'Layanan',
    description: 'Layanan konstruksi gedung, MEP, desain, jaringan data, smart building, dan pengembangan aplikasi.',
    alternates: { canonical: division ? `/services?divisi=${DIVISIONS[division].slug}` : '/services' },
  };
}

export default async function ServicesPage({ searchParams }: Props) {
  const division = divisionFromSlug((await searchParams).divisi);
  const all = await getServices();
  const counts = {
    ALL: all.length,
    CONSTRUCTION: all.filter((s) => s.division === 'CONSTRUCTION').length,
    TECHNOLOGY: all.filter((s) => s.division === 'TECHNOLOGY').length,
  };
  const groups = (division ? [DIVISIONS[division]] : DIVISION_LIST)
    .map((d) => ({ d, items: all.filter((s) => s.division === d.key) }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      <PageBanner
        path={[{ href: '/services', label: 'layanan' }]}
        title={division ? `Layanan ${DIVISIONS[division].label}` : 'Layanan kami'}
        lead="Dua divisi yang bisa dipesan terpisah atau digabung dalam satu proyek. Pilih layanan untuk melihat cakupan pekerjaannya."
      />
      <section className="wrap py-14">
        <DivisionTabs base="/services" active={division} counts={counts} />

        {groups.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-line2 p-12 text-center">
            <p className="text-lg">Daftar layanan sedang diperbarui.</p>
            <Link href="/contact" className="btn-primary mt-6">Hubungi kami</Link>
          </div>
        ) : (
          groups.map(({ d, items }) => (
            <div key={d.key} className="mt-12">
              {!division && (
                <div className="mb-6 flex items-center gap-3">
                  <span className={cn('flex h-10 w-10 items-center justify-center rounded-lg border', d.chip)}>
                    <DivisionIcon division={d.key} className="h-5 w-5" />
                  </span>
                  <h2 className="text-2xl font-bold">Divisi {d.label}</h2>
                  <span className="h-px flex-1 bg-line" aria-hidden="true" />
                </div>
              )}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((s, i) => (
                  <ServiceCard key={s.id} service={s} delay={(i % 3) * 90} />
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </>
  );
}
