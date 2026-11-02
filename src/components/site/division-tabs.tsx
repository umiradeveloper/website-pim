import Link from 'next/link';
import type { Division } from '@/lib/types';
import { cn } from '@/lib/utils';

/** Filter divisi berbasis URL (?divisi=...), jadi tetap jalan tanpa JavaScript dan bisa dibagikan. */
export function DivisionTabs({ base, active, counts }: { base: string; active?: Division; counts: Record<'ALL' | Division, number> }) {
  const tabs: { key?: Division; label: string; href: string; count: number }[] = [
    { label: 'Semua', href: base, count: counts.ALL },
    { key: 'CONSTRUCTION', label: 'Konstruksi', href: `${base}?divisi=konstruksi`, count: counts.CONSTRUCTION },
    { key: 'TECHNOLOGY', label: 'Teknologi', href: `${base}?divisi=teknologi`, count: counts.TECHNOLOGY },
  ];
  return (
    <nav aria-label="Filter divisi" className="flex flex-wrap gap-2">
      {tabs.map((t) => {
        const on = t.key === active;
        return (
          <Link
            key={t.label}
            href={t.href}
            scroll={false}
            aria-current={on ? 'page' : undefined}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[0.95rem] font-medium transition',
              on
                ? t.key === 'CONSTRUCTION'
                  ? 'border-signal bg-signal/10 text-fg'
                  : t.key === 'TECHNOLOGY'
                    ? 'border-tech bg-tech/10 text-fg'
                    : 'border-fg/60 bg-panel2 text-fg'
                : 'border-line2 text-muted hover:border-line2 hover:text-fg',
            )}
          >
            {t.label}
            <span className="font-mono text-xs text-dim">{t.count}</span>
          </Link>
        );
      })}
    </nav>
  );
}
