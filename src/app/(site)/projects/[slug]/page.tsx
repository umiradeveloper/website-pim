import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DivisionBadge } from '@/components/site/division-badge';
import { ProjectCard } from '@/components/site/project-card';
import { DivisionIcon } from '@/components/site/service-icon';
import { WhatsAppButton } from '@/components/site/whatsapp-button';
import { DIVISIONS } from '@/lib/divisions';
import { getProject, getProjects, getSite } from '@/lib/site';
import { paragraphs } from '@/lib/utils';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: 'Proyek tidak ditemukan', robots: { index: false } };
  const title = project.metaTitle || project.name;
  const description = project.metaDescription || project.summary;
  return {
    title,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title,
      description,
      url: `/projects/${project.slug}`,
      images: project.imageUrl ? [{ url: project.imageUrl, alt: project.imageAlt || project.name }] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const [project, all, { settings }] = await Promise.all([getProject(slug), getProjects(), getSite()]);
  if (!project) notFound();
  const related = all.filter((p) => p.id !== project.id && p.division === project.division).slice(0, 3);
  const d = DIVISIONS[project.division];

  // Lembar data proyek, ditampilkan seperti kop gambar kerja
  const sheet = [
    { label: 'Klien', value: project.client },
    { label: 'Lokasi', value: project.location },
    { label: 'Tahun', value: String(project.year) },
    { label: 'Divisi', value: d.label },
    ...(project.contractValue ? [{ label: 'Nilai kontrak', value: project.contractValue }] : []),
  ];

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_30%,#000_25%,transparent_80%)]" />
        <div className="wrap relative py-14 sm:py-16">
          <nav aria-label="Breadcrumb" className="font-mono text-sm text-dim">
            <ol className="flex flex-wrap items-center gap-1">
              <li><Link href="/" className="hover:text-signal">~</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/projects" className="hover:text-signal">proyek</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="truncate text-signal">{project.slug}</li>
            </ol>
          </nav>
          <div className="mt-5 animate-fade-up"><DivisionBadge division={project.division} /></div>
          <h1 className="mt-4 max-w-3xl animate-fade-up text-4xl font-bold sm:text-5xl [animation-delay:80ms]">{project.name}</h1>
          <p className="mt-5 max-w-prose animate-fade-up text-lg text-muted [animation-delay:140ms]">{project.summary}</p>
        </div>
      </section>

      <section className="wrap grid gap-12 py-16 lg:grid-cols-[1.5fr_1fr]">
        <article className="min-w-0">
          <div className="overflow-hidden rounded-2xl border border-line">
            {project.imageUrl ? (
              <img src={project.imageUrl} alt={project.imageAlt || project.name} width={1200} height={750}
                className="aspect-[16/10] w-full object-cover" />
            ) : (
              <div className="grid-bg flex aspect-[16/10] w-full items-center justify-center bg-ink">
                <DivisionIcon division={project.division} className={`h-20 w-20 ${d.text} opacity-70`} />
              </div>
            )}
          </div>
          <h2 className="mt-10 text-2xl font-bold">Lingkup pekerjaan</h2>
          <div className="prose-body mt-5 max-w-prose text-[1.06rem] text-fg/90">
            {paragraphs(project.description).map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <Link href="/projects" className="mt-10 inline-flex items-center gap-2 text-muted hover:text-signal">
            <ArrowLeft size={18} aria-hidden="true" /> Kembali ke semua proyek
          </Link>
        </article>

        <aside className="space-y-5">
          <div className="overflow-hidden rounded-2xl border border-line2 bg-panel">
            <p className="flex items-center justify-between border-b border-line2 px-5 py-3 font-mono text-xs uppercase tracking-[0.14em] text-dim">
              <span>Lembar data proyek</span>
              <span className={d.text}>{project.year}</span>
            </p>
            <dl className="divide-y divide-line">
              {sheet.map((row) => (
                <div key={row.label} className="grid grid-cols-[120px_1fr] gap-3 px-5 py-3.5">
                  <dt className="font-mono text-xs uppercase tracking-[0.1em] text-dim">{row.label}</dt>
                  <dd className="font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="glow-card p-6" data-division={project.division}>
            <div className="relative z-10 space-y-4">
              <h2 className="text-lg font-semibold">Punya proyek serupa?</h2>
              <p className="text-[0.96rem] text-muted">Ceritakan kebutuhan Anda, kami siapkan survei dan penawaran.</p>
              <Link href="/contact" className="btn-primary w-full">
                Minta penawaran <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <WhatsAppButton number={settings.whatsappNumber} message={`Halo, saya ingin diskusi proyek serupa: ${project.name}.`} />
            </div>
          </div>
        </aside>
      </section>

      {related.length > 0 && (
        <section className="wrap pb-8">
          <h2 className="text-2xl font-bold">Proyek {d.label.toLowerCase()} lainnya</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p, i) => <ProjectCard key={p.id} project={p} delay={i * 90} />)}
          </div>
        </section>
      )}
    </>
  );
}
