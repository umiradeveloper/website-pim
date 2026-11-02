import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import type { Service } from '@/lib/types';
import { cn } from '@/lib/utils';
import { DivisionBadge } from './division-badge';
import { ServiceIcon } from './service-icon';

export function ServiceCard({ service, delay = 0 }: { service: Service; delay?: number }) {
  const build = service.division === 'CONSTRUCTION';
  return (
    <Link
      href={`/services/${service.slug}`}
      data-reveal
      data-division={service.division}
      style={{ ['--d' as string]: `${delay}ms` } as React.CSSProperties}
      className="glow-card group flex h-full flex-col overflow-hidden p-6 hover:bg-panel2 sm:p-7"
    >
      {build && <span className="hazard absolute inset-x-0 top-0 h-1 opacity-80" aria-hidden="true" />}
      <div className="relative z-10 flex items-start justify-between gap-4">
        <span
          className={cn(
            'flex h-12 w-12 items-center justify-center rounded-xl border',
            build ? 'border-signal/40 bg-signal/10 text-signal' : 'border-tech/30 bg-tech/10 text-tech',
          )}
        >
          <ServiceIcon name={service.icon} className="h-6 w-6" />
        </span>
        <DivisionBadge division={service.division} />
      </div>
      <h3 className="relative z-10 mt-6 text-xl font-semibold">{service.name}</h3>
      <p className="relative z-10 mt-2.5 flex-1 text-[0.98rem] text-muted">{service.shortDescription}</p>
      <p className="relative z-10 mt-6 flex items-center justify-between gap-3 font-mono text-xs text-dim">
        <span className="truncate">/services/{service.slug}</span>
        <ArrowUpRight
          className={cn('h-5 w-5 shrink-0 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5', build ? 'group-hover:text-signal' : 'group-hover:text-tech')}
          aria-hidden="true"
        />
      </p>
    </Link>
  );
}
