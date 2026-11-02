import Link from 'next/link';
import { GoldSwoosh } from './gold-swoosh';

/** Banner halaman dalam: breadcrumb bergaya path terminal + judul. */
export function PageBanner({
  path,
  title,
  lead,
}: {
  path: { href: string; label: string }[];
  title: string;
  lead?: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,#000_20%,transparent_75%)]" />
      <div className="absolute -top-40 left-1/2 h-80 w-[680px] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
      <div className="wrap relative pb-20 pt-16 sm:pb-24 sm:pt-20">
        <nav aria-label="Breadcrumb" className="font-mono text-sm text-dim">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link href="/" className="hover:text-signal">~</Link>
            </li>
            {path.map((p, i) => (
              <li key={p.href} className="flex items-center gap-1">
                <span aria-hidden="true">/</span>
                {i === path.length - 1 ? (
                  <span aria-current="page" className="text-signal">{p.label}</span>
                ) : (
                  <Link href={p.href} className="hover:text-signal">{p.label}</Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-5 max-w-3xl animate-fade-up text-4xl font-semibold sm:text-5xl">{title}</h1>
        {lead && (
          <p className="mt-5 max-w-prose animate-fade-up text-lg text-muted [animation-delay:120ms]">{lead}</p>
        )}
      </div>
      <GoldSwoosh className="opacity-80" />
    </section>
  );
}
