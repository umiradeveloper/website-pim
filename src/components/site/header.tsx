'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Settings } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Logo } from './logo';

const NAV = [
  { href: '/', label: 'Beranda' },
  { href: '/about', label: 'Tentang Kami' },
  { href: '/services', label: 'Layanan' },
  { href: '/projects', label: 'Proyek' },
  { href: '/contact', label: 'Kontak' },
];

export function Header({ settings }: { settings: Settings }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-colors duration-300',
        scrolled || open ? 'border-line bg-ink/85 backdrop-blur-xl' : 'border-transparent bg-transparent',
      )}
    >
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink"
      >
        Lewati ke konten
      </a>
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <Link href="/" aria-label={`${settings.companyName} — Beranda`} className="shrink-0">
          <Logo settings={settings} />
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={cn(
                'relative rounded-md px-3.5 py-2 text-[0.95rem] font-medium transition-colors',
                isActive(item.href) ? 'text-fg' : 'text-muted hover:text-fg',
              )}
            >
              {item.label}
              <span
                className={cn(
                  'absolute inset-x-3.5 -bottom-[3px] h-[2px] rounded-full bg-accent transition-transform duration-300',
                  isActive(item.href) ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            </Link>
          ))}
        </nav>

        <div className="hidden md:block">
          <Link href="/contact" className="btn-primary !px-4 !py-2.5 text-sm">
            Konsultasi Gratis
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line2 text-fg md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div id="menu-mobile" hidden={!open} className="border-t border-line md:hidden">
        <nav aria-label="Navigasi mobile" className="wrap flex flex-col gap-1 py-4">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={cn(
                'rounded-lg px-3 py-3 text-base font-medium',
                isActive(item.href) ? 'bg-panel2 text-fg' : 'text-muted',
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/contact" className="btn-primary mt-2">
            Konsultasi Gratis
          </Link>
        </nav>
      </div>
    </header>
  );
}
