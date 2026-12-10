'use client';

import { RotateCw } from 'lucide-react';

/**
 * Menangkap error dari layout website publik, misalnya saat API backend tidak bisa dihubungi.
 * (site)/error.tsx tidak bisa menangkap error dari (site)/layout.tsx karena berada di dalamnya,
 * jadi tanpa file ini pengunjung hanya melihat halaman kosong bawaan Next.js.
 */
export default function RootError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-16">
      <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,#000_15%,transparent_70%)]" />
      <div className="relative max-w-md text-center">
        <img src="/brand/emblem.png" alt="" aria-hidden="true" width={80} height={64} className="mx-auto h-16 w-auto" />
        <p className="eyebrow mt-6 !text-signal">gangguan sementara</p>
        <h1 className="mt-3 text-3xl font-bold">Website sedang tidak dapat dimuat</h1>
        <p className="mt-3 text-muted">
          Server kami sedang tidak dapat dihubungi. Silakan muat ulang halaman dalam beberapa saat.
        </p>
        <button type="button" onClick={reset} className="btn-primary mt-8">
          <RotateCw size={18} aria-hidden="true" /> Coba lagi
        </button>
      </div>
    </main>
  );
}
