import type { Metadata } from 'next';
import { PageBanner } from '@/components/site/page-banner';
import { getSite } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi',
  alternates: { canonical: '/privacy' },
};

type Block = { type: 'h2' | 'p' | 'ul'; text?: string; items?: string[] };

/** Parser sederhana untuk teks kebijakan dari CMS (## judul, - daftar, paragraf). Tidak merender HTML. */
function parse(text: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of text.split(/\n{2,}/)) {
    const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((l) => l.startsWith('- '))) {
      blocks.push({ type: 'ul', items: lines.map((l) => l.slice(2)) });
    } else if (lines[0].startsWith('#')) {
      const heading = lines[0].replace(/^#+\s*/, '');
      if (!lines[0].startsWith('# ')) blocks.push({ type: 'h2', text: heading });
      const rest = lines.slice(1);
      if (rest.length && rest.every((l) => l.startsWith('- '))) blocks.push({ type: 'ul', items: rest.map((l) => l.slice(2)) });
      else if (rest.length) blocks.push({ type: 'p', text: rest.join(' ') });
    } else {
      blocks.push({ type: 'p', text: lines.join(' ') });
    }
  }
  return blocks;
}

export default async function PrivacyPage() {
  const { settings } = await getSite();
  const blocks = parse(settings.privacyPolicy || '');
  return (
    <>
      <PageBanner path={[{ href: '/privacy', label: 'kebijakan-privasi' }]} title="Kebijakan Privasi" />
      <section className="wrap py-16">
        <div className="max-w-prose space-y-5 text-[1.05rem] text-fg/90">
          {blocks.length === 0 && <p className="text-muted">Kebijakan privasi sedang disiapkan.</p>}
          {blocks.map((b, i) =>
            b.type === 'h2' ? (
              <h2 key={i} className="!mt-10 text-2xl font-semibold">{b.text}</h2>
            ) : b.type === 'ul' ? (
              <ul key={i} className="list-disc space-y-2 pl-6 marker:text-accent">
                {b.items?.map((it) => <li key={it}>{it}</li>)}
              </ul>
            ) : (
              <p key={i}>{b.text}</p>
            ),
          )}
        </div>
      </section>
    </>
  );
}
