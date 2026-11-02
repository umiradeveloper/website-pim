import { MapPin } from 'lucide-react';
import Link from 'next/link';
import type { Project } from '@/lib/types';
import { DivisionBadge } from './division-badge';
import { DivisionIcon } from './service-icon';

/** Kartu proyek. Tanpa foto, tampil "lembar gambar" kosong bergaris blueprint dengan ikon divisi. */
export function ProjectCard({ project, delay = 0 }: { project: Project; delay?: number }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      data-reveal
      data-division={project.division}
      style={{ ['--d' as string]: `${delay}ms` } as React.CSSProperties}
      className="glow-card group flex h-full flex-col overflow-hidden hover:bg-panel2"
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-ink">
        {project.imageUrl ? (
          <img
            src={project.imageUrl}
            alt={project.imageAlt || project.name}
            loading="lazy"
            width={640}
            height={400}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid-bg flex h-full w-full items-center justify-center">
            <DivisionIcon
              division={project.division}
              className={`h-14 w-14 ${project.division === 'CONSTRUCTION' ? 'text-signal/70' : 'text-tech/70'}`}
            />
          </div>
        )}
        <span className="absolute left-3 top-3"><DivisionBadge division={project.division} className="bg-ink/80 backdrop-blur" /></span>
        <span className="title-block absolute bottom-3 right-3 bg-ink/80 px-2 py-1 backdrop-blur">{project.year}</span>
      </div>
      <div className="relative z-10 flex flex-1 flex-col p-6">
        <h3 className="text-lg font-semibold">{project.name}</h3>
        <p className="mt-2 flex-1 text-[0.96rem] text-muted">{project.summary}</p>
        <p className="mt-5 flex items-center gap-1.5 text-sm text-dim">
          <MapPin size={15} aria-hidden="true" /> {project.location}
        </p>
      </div>
    </Link>
  );
}
