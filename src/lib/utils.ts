import { clsx, type ClassValue } from 'clsx';
import type { MessageStatus } from './types';

export const cn = (...v: ClassValue[]) => clsx(v);

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

export function waLink(number: string, message?: string): string | null {
  const digits = number.replace(/\D/g, '');
  if (!digits) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${text}`;
}

/** Pecah teks polos menjadi paragraf. Tidak pernah merender HTML dari CMS (aman dari XSS). */
export const paragraphs = (text: string | null | undefined): string[] =>
  (text ?? '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

export const formatDate = (iso: string, withTime = true) =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    timeZone: 'Asia/Jakarta',
  }).format(new Date(iso));

export const formatBytes = (n: number) =>
  n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;

export const MESSAGE_STATUS: Record<MessageStatus, { label: string; tone: string }> = {
  NEW: { label: 'Baru', tone: 'bg-accent/15 text-accent border-accent/40' },
  IN_PROGRESS: { label: 'Diproses', tone: 'bg-signal/15 text-signal border-signal/40' },
  REPLIED: { label: 'Dibalas', tone: 'bg-ok/15 text-ok border-ok/40' },
  CLOSED: { label: 'Selesai', tone: 'bg-dim/15 text-muted border-line2' },
};


