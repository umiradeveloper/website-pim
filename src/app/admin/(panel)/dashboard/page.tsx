'use client';

import { ArrowRight, HardHat, Inbox, MailWarning, RadioTower } from 'lucide-react';
import Link from 'next/link';
import { Card, FormError, PageHeader, Skeleton, StatusPill } from '@/components/admin/ui';
import { useResource } from '@/components/admin/use-resource';
import type { MessageSummary } from '@/lib/types';
import { formatDate } from '@/lib/utils';

type Summary = {
  liveServices: number;
  totalServices: number;
  liveProjects: number;
  totalMessages: number;
  newMessages: number;
  recentMessages: MessageSummary[];
  recentActivity: { id: number; action: string; entity: string | null; createdAt: string; user: { name: string } | null }[];
};

const ACTION_LABEL: Record<string, string> = {
  'auth.login': 'Login',
  'auth.logout': 'Logout',
  'auth.login_failed': 'Login gagal',
  'auth.locked': 'Akun dikunci sementara',
  'auth.password_changed': 'Mengganti password',
  'content.hero_updated': 'Memperbarui Hero',
  'content.profile_updated': 'Memperbarui Company Profile',
  'settings.updated': 'Memperbarui Website Settings',
  'service.created': 'Menambah layanan',
  'service.updated': 'Memperbarui layanan',
  'service.deleted': 'Menghapus layanan',
  'service.activated': 'Mengaktifkan layanan',
  'service.deactivated': 'Menonaktifkan layanan',
  'service.reordered': 'Mengubah urutan layanan',
  'project.created': 'Menambah proyek',
  'project.updated': 'Memperbarui proyek',
  'project.deleted': 'Menghapus proyek',
  'media.uploaded': 'Mengunggah media',
  'media.updated': 'Memperbarui media',
  'media.deleted': 'Menghapus media',
  'message.updated': 'Memperbarui status pesan',
};

export default function DashboardPage() {
  const { data, error, loading } = useResource<Summary>('/admin/dashboard');

  const stats = data
    ? [
        { label: 'Layanan tayang', value: data.liveServices, sub: `dari ${data.totalServices} layanan`, icon: RadioTower, tone: 'text-ok', href: '/admin/services' },
        { label: 'Pesan baru', value: data.newMessages, sub: 'menunggu tindak lanjut', icon: MailWarning, tone: 'text-accent', href: '/admin/inbox?status=NEW' },
        { label: 'Total pesan masuk', value: data.totalMessages, sub: 'sejak website aktif', icon: Inbox, tone: 'text-muted', href: '/admin/inbox' },
        { label: 'Proyek tayang', value: data.liveProjects, sub: 'tampil di halaman Proyek', icon: HardHat, tone: 'text-signal', href: '/admin/projects' },
      ]
    : [];

  return (
    <>
      <PageHeader title="Dashboard" desc="Ringkasan konten dan pesan masuk. Semua angka dihitung langsung dari database." />
      <FormError message={error} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading && !data
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[124px]" />)
          : stats.map((s) => (
              <Link key={s.label} href={s.href} className="group rounded-xl border border-line bg-panel p-5 transition hover:border-accent/50">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted">{s.label}</p>
                  <s.icon size={18} className={s.tone} aria-hidden="true" />
                </div>
                <p className="mt-3 font-display text-3xl font-semibold tabular-nums">{s.value}</p>
                <p className="mt-1 text-xs text-dim">{s.sub}</p>
              </Link>
            ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Pesan terbaru</h2>
            <Link href="/admin/inbox" className="inline-flex items-center gap-1 text-sm text-accent hover:underline">
              Buka inbox <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          {data && data.recentMessages.length === 0 && (
            <p className="py-8 text-center text-sm text-dim">Belum ada pesan masuk dari formulir kontak.</p>
          )}
          <ul className="divide-y divide-line">
            {data?.recentMessages.map((m) => (
              <li key={m.id}>
                <Link href={`/admin/inbox/${m.id}`} className="flex flex-col gap-1 py-3 hover:bg-panel2/50 sm:flex-row sm:items-center sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{m.subject}</p>
                    <p className="truncate text-sm text-dim">
                      {m.name} · {m.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusPill status={m.status} />
                    <span className="whitespace-nowrap font-mono text-xs text-dim">{formatDate(m.createdAt)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold">Aktivitas admin</h2>
          {data && data.recentActivity.length === 0 && <p className="text-sm text-dim">Belum ada aktivitas.</p>}
          <ol className="relative space-y-4 border-l border-line pl-5">
            {data?.recentActivity.map((a) => (
              <li key={a.id} className="relative">
                <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-accent" />
                <p className="text-sm">{ACTION_LABEL[a.action] ?? a.action}</p>
                <p className="font-mono text-xs text-dim">
                  {a.user?.name ?? 'Sistem'} · {formatDate(a.createdAt)}
                </p>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </>
  );
}
