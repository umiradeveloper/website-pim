'use client';

import { RotateCw } from 'lucide-react';

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="wrap flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow !text-signal">gangguan sementara</p>
      <h1 className="mt-4 text-3xl font-semibold">Halaman belum dapat dimuat</h1>
      <p className="mt-3 max-w-md text-muted">
        Server sedang tidak dapat dihubungi. Silakan muat ulang halaman dalam beberapa saat.
      </p>
      <button type="button" onClick={reset} className="btn-primary mt-8">
        <RotateCw size={18} aria-hidden="true" /> Coba lagi
      </button>
    </section>
  );
}
