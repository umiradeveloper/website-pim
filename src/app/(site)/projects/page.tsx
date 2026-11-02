import type { Metadata } from 'next';
import Link from 'next/link';
import { DivisionTabs } from '@/components/site/division-tabs';
import { PageBanner } from '@/components/site/page-banner';
import { ProjectCard } from '@/components/site/project-card';
import { DIVISIONS, divisionFromSlug } from '@/lib/divisions';
import { getProjects } from '@/lib/site';

type Props = { searchParams: Promise<{ divisi?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const division = divisionFromSlug((await searchParams).divisi);
  return {
    title: division ? `Proyek ${DIVISIONS[division].label}` : 'Proyek',
    description: 'Daftar proyek konstruksi dan teknologi yang telah kami kerjakan.',
    alternates: { canonical: division ? `/projects?divisi=${DIVISIONS[division].slug}` : '/projects' },
  };
}

export default async function ProjectsPage({ searchParams }: Props) {
  const division = divisionFromSlug((await searchParams).divisi);
  const all = await getProjects();
  const list = division ? all.filter((p) => p.division === division) : all;
  const counts = {
    ALL: all.length,
    CONSTRUCTION: all.filter((p) => p.division === 'CONSTRUCTION').length,
    TECHNOLOGY: all.filter((p) => p.division === 'TECHNOLOGY').length,
  };

  return (
    <>
      <PageBanner
        path={[{ href: '/projects', label: 'proyek' }]}
        title={division ? `Proyek ${DIVISIONS[division].label}` : 'Proyek kami'}
        lead="Pekerjaan gedung, instalasi, jaringan, dan sistem yang sudah kami selesaikan untuk klien."
      />
      <section className="wrap py-14">
        <DivisionTabs base="/projects" active={division} counts={counts} />
        {list.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-line2 p-12 text-center">
            <p className="text-lg">Belum ada proyek yang ditampilkan untuk kategori ini.</p>
            <Link href="/contact" className="btn-primary mt-6">Diskusikan proyek Anda</Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p, i) => (
              <ProjectCard key={p.id} project={p} delay={(i % 3) * 90} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
