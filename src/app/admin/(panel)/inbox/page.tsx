'use client';

import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Card, FormError, Input, PageHeader, Skeleton, StatusPill } from '@/components/admin/ui';
import { useResource } from '@/components/admin/use-resource';
import type { MessageStatus, MessageSummary } from '@/lib/types';
import { cn, formatDate, MESSAGE_STATUS } from '@/lib/utils';

type ListResult = {
  items: MessageSummary[];
  total: number;
  page: number;
  pageSize: number;
  statusCounts: Record<MessageStatus, number>;
};

const STATUSES = Object.keys(MESSAGE_STATUS) as MessageStatus[];

function Inbox() {
  const router = useRouter();
  const params = useSearchParams();
  const status = (params.get('status') as MessageStatus | null) ?? null;
  const page = Math.max(1, Number(params.get('page') ?? 1));
  const q = params.get('q') ?? '';
  const [search, setSearch] = useState(q);

  const qs = new URLSearchParams();
  if (status && STATUSES.includes(status)) qs.set('status', status);
  if (q) qs.set('search', q);
  qs.set('page', String(page));
  const { data, error, loading } = useResource<ListResult>(`/admin/messages?${qs.toString()}`);

  const go = (next: { status?: string | null; page?: number; q?: string }) => {
    const p = new URLSearchParams(params.toString());
    const set = (k: string, v: string | null | undefined) => (v ? p.set(k, v) : p.delete(k));
    if ('status' in next) set('status', next.status);
    if ('q' in next) set('q', next.q);
    set('page', next.page && next.page > 1 ? String(next.page) : null);
    router.replace(`/admin/inbox${p.toString() ? `?${p}` : ''}`);
  };

  // Pencarian dengan jeda agar tidak memanggil API di setiap ketikan
  useEffect(() => {
    if (search === q) return;
    const t = setTimeout(() => go({ q: search.trim(), page: 1 }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const totalAll = data ? Object.values(data.statusCounts).reduce((a, b) => a + b, 0) : 0;
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <PageHeader title="Contact Inbox" desc="Pesan dari formulir kontak website. Hanya dapat dibaca oleh administrator." />
      <FormError message={error} />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter status">
          {[{ key: null as MessageStatus | null, label: 'Semua', count: totalAll }, ...STATUSES.map((s) => ({ key: s, label: MESSAGE_STATUS[s].label, count: data?.statusCounts[s] ?? 0 }))].map((f) => (
            <button key={f.label} type="button" aria-pressed={status === f.key} onClick={() => go({ status: f.key, page: 1 })}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition',
                status === f.key ? 'border-accent bg-accent/10 text-fg' : 'border-line2 text-muted hover:text-fg',
              )}>
              {f.label}
              <span className="font-mono text-xs text-dim">{f.count}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-80">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-dim" aria-hidden="true" />
          <Input type="search" aria-label="Cari nama atau email" placeholder="Cari nama atau email…" value={search}
            onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>

      <Card className="!p-0">
        {loading && !data ? (
          <div className="space-y-2 p-5">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : data && data.items.length === 0 ? (
          <p className="p-10 text-center text-muted">{q || status ? 'Tidak ada pesan yang cocok dengan filter.' : 'Belum ada pesan masuk.'}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[0.93rem]">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-dim">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Pengirim</th>
                  <th scope="col" className="px-4 py-3 font-medium">Subjek</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 font-medium">Diterima</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data?.items.map((m) => (
                  <tr key={m.id} className={cn('cursor-pointer hover:bg-panel2/50', m.status === 'NEW' && 'bg-accent/[0.03]')}
                    onClick={() => router.push(`/admin/inbox/${m.id}`)}>
                    <td className="px-4 py-3">
                      <Link href={`/admin/inbox/${m.id}`} className={cn('block', m.status === 'NEW' && 'font-semibold')} onClick={(e) => e.stopPropagation()}>
                        {m.name}
                      </Link>
                      <span className="text-sm text-dim">{m.email}</span>
                    </td>
                    <td className="max-w-[320px] truncate px-4 py-3">{m.subject}</td>
                    <td className="px-4 py-3"><StatusPill status={m.status} /></td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-dim">{formatDate(m.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {data && pages > 1 && (
        <nav aria-label="Halaman" className="mt-4 flex items-center justify-between text-sm text-muted">
          <span>Halaman {data.page} dari {pages} · {data.total} pesan</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => go({ page: page - 1 })}
              className="inline-flex items-center gap-1 rounded-lg border border-line2 px-3 py-1.5 disabled:opacity-40"><ChevronLeft size={16} /> Sebelumnya</button>
            <button type="button" disabled={page >= pages} onClick={() => go({ page: page + 1 })}
              className="inline-flex items-center gap-1 rounded-lg border border-line2 px-3 py-1.5 disabled:opacity-40">Berikutnya <ChevronRight size={16} /></button>
          </div>
        </nav>
      )}
    </>
  );
}

export default function InboxPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <Inbox />
    </Suspense>
  );
}
