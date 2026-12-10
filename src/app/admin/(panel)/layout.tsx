'use client';

import {
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Rocket,
  Settings,
  Building2,
  HardHat,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/admin-api';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/hero', label: 'Hero Section', icon: Rocket },
  { href: '/admin/profile', label: 'Company Profile', icon: Building2 },
  { href: '/admin/services', label: 'Services', icon: Layers },
  { href: '/admin/projects', label: 'Projects', icon: HardHat },
  { href: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { href: '/admin/inbox', label: 'Contact Inbox', icon: Inbox, badge: true },
  { href: '/admin/settings', label: 'Website Settings', icon: Settings },
  { href: '/admin/password', label: 'Change Password', icon: KeyRound },
];

type Me = { user: { id: number; name: string; email: string } };

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<Me['user'] | null>(null);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  useEffect(() => {
    api<Me>('/auth/me').then((r) => setMe(r.user)).catch(() => undefined);
  }, []);
  useEffect(() => {
    setOpen(false);
    api<{ count: number }>('/admin/messages/unread-count').then((r) => setUnread(r.count)).catch(() => undefined);
  }, [pathname]);

  async function logout() {
    setLoggingOut(true);
    try {
      await api('/auth/logout', { method: 'POST' });
      router.replace('/admin/login');
      router.refresh();
    } catch (e) {
      // Cookie sesi httpOnly hanya bisa dihapus server: jangan pura-pura sudah keluar
      setLoggingOut(false);
      setLogoutError(e instanceof Error ? e.message : 'Logout gagal. Coba lagi.');
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-line px-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/40 bg-accent/10 font-mono text-xs font-bold text-accent">
          CMS
        </span>
        <span className="font-display font-semibold">Admin Panel</span>
      </div>
      <nav aria-label="Menu admin" className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {NAV.map(({ href, label, icon: Icon, badge }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.93rem] font-medium transition',
                active ? 'bg-accent/10 text-fg' : 'text-muted hover:bg-panel2 hover:text-fg',
              )}
            >
              {active && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-accent" />}
              <Icon size={18} className={active ? 'text-accent' : 'text-dim group-hover:text-muted'} aria-hidden="true" />
              <span className="flex-1">{label}</span>
              {badge && unread > 0 && (
                <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-[0.7rem] font-bold text-accent-ink" aria-label={`${unread} pesan baru`}>
                  {unread}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-line p-3">
        <a href="/" target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.93rem] text-muted hover:bg-panel2 hover:text-fg">
          <ExternalLink size={18} className="text-dim" aria-hidden="true" /> Lihat website
        </a>
        <button type="button" onClick={logout} disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[0.93rem] text-muted hover:bg-bad/10 hover:text-bad">
          <LogOut size={18} aria-hidden="true" /> {loggingOut ? 'Keluar…' : 'Logout'}
        </button>
        {logoutError && <p role="alert" className="px-3 pt-1 text-xs text-bad">{logoutError}</p>}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-line bg-panel lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[min(280px,85vw)] animate-fade-up border-r border-line bg-panel">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-line bg-ink/85 px-4 backdrop-blur sm:px-6">
          <button type="button" className="rounded-lg border border-line2 p-2 lg:hidden" aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <p className="hidden font-mono text-xs text-dim sm:block">
            {pathname.replace('/admin', 'admin')}
          </p>
          {me && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium leading-tight">{me.name}</p>
                <p className="text-xs text-dim">{me.email}</p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/15 font-semibold text-accent">
                {me.name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
