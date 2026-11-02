import { DIVISIONS } from '@/lib/divisions';
import type { Division } from '@/lib/types';
import { cn } from '@/lib/utils';

export function DivisionBadge({ division, className }: { division: Division; className?: string }) {
  const d = DIVISIONS[division];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[0.7rem] uppercase tracking-[0.1em]',
        d.chip,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', division === 'CONSTRUCTION' ? 'bg-signal' : 'bg-tech')} />
      {d.label}
    </span>
  );
}
