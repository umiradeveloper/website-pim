import Link from 'next/link';

export function NotFoundView({ what = 'Halaman' }: { what?: string }) {
  return (
    <section className="relative overflow-hidden">
      <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,#000_15%,transparent_70%)]" />
      <div className="wrap relative flex flex-col items-center py-28 text-center">
        <p className="eyebrow !text-signal">error 404</p>
        <p
          aria-hidden="true"
          className="mt-4 select-none font-display text-[clamp(5rem,18vw,10rem)] font-bold leading-none text-gradient animate-shimmer"
        >
          404
        </p>
        <h1 className="mt-4 text-3xl font-semibold">{what} tidak ditemukan</h1>
        <p className="mt-3 max-w-md text-muted">
          Alamat yang Anda buka tidak tersedia atau sudah tidak dipublikasikan. Silakan kembali ke beranda atau lihat
          daftar layanan kami.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">Kembali ke Beranda</Link>
          <Link href="/services" className="btn-ghost">Lihat Layanan</Link>
        </div>
      </div>
    </section>
  );
}
