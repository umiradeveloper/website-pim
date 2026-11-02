import Link from 'next/link';
import type { Service, Settings } from '@/lib/types';
import { Logo } from './logo';

export function Footer({ settings, services }: { settings: Settings; services: Service[] }) {
  const socials = [
    { label: 'LinkedIn', url: settings.linkedinUrl },
    { label: 'Instagram', url: settings.instagramUrl },
    { label: 'Facebook', url: settings.facebookUrl },
    { label: 'YouTube', url: settings.youtubeUrl },
  ].filter((s) => s.url);

  return (
    <footer className="relative mt-24 border-t border-line bg-panel/50">
      <div className="gold-line pointer-events-none absolute inset-x-0 top-0 h-[2px]" aria-hidden="true" />
      <div className="wrap grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="space-y-4">
          <Logo settings={settings} />
          {settings.footerText && <p className="max-w-xs text-[0.95rem] text-muted">{settings.footerText}</p>}
          {socials.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex rounded-md border border-line2 px-3 py-1.5 text-sm text-muted transition hover:border-accent hover:text-fg"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className="eyebrow mb-4 !text-dim">Perusahaan</h2>
          <ul className="space-y-2.5 text-[0.95rem]">
            <li><Link className="text-muted hover:text-fg" href="/about">Tentang Kami</Link></li>
            <li><Link className="text-muted hover:text-fg" href="/services">Layanan</Link></li>
            <li><Link className="text-muted hover:text-fg" href="/projects">Proyek</Link></li>
            <li><Link className="text-muted hover:text-fg" href="/contact">Kontak</Link></li>
            <li><Link className="text-muted hover:text-fg" href="/privacy">Kebijakan Privasi</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="eyebrow mb-4 !text-dim">Layanan</h2>
          <ul className="space-y-2.5 text-[0.95rem]">
            {services.slice(0, 6).map((s) => (
              <li key={s.id}>
                <Link className="text-muted hover:text-fg" href={`/services/${s.slug}`}>
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow mb-4 !text-dim">Kontak</h2>
          <address className="space-y-3 text-[0.95rem] not-italic text-muted">
            <p className="whitespace-pre-line">{settings.address}</p>
            <p>
              <a className="hover:text-fg" href={`mailto:${settings.email}`}>{settings.email}</a>
            </p>
            <p>
              <a className="hover:text-fg" href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}>{settings.phone}</a>
            </p>
          </address>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="wrap flex flex-col gap-2 py-5 text-sm text-dim sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.companyName}. Hak cipta dilindungi.
          </p>
          <p className="font-mono text-xs">status: <span className="text-ok">● semua sistem normal</span></p>
        </div>
      </div>
    </footer>
  );
}
