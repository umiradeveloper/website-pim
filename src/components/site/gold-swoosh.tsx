/**
 * Garis emas miring dari banner brand: tipis di kiri, menebal ke tengah, naik ke kanan.
 * Dipakai di tepi bawah hero dan banner halaman. Murni dekoratif.
 */
export function GoldSwoosh({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 h-[56px] w-full sm:h-[72px] ${className}`}
    >
      <defs>
        <linearGradient id="swoosh-gold" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#a8752a" stopOpacity="0" />
          <stop offset="0.25" stopColor="#a8752a" />
          <stop offset="0.6" stopColor="#f7dd8f" />
          <stop offset="0.85" stopColor="#d4a64a" />
          <stop offset="1" stopColor="#d4a64a" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path d="M0 90 C 420 86 980 54 1440 0 L1440 3 C 990 66 430 90 0 90 Z" fill="url(#swoosh-gold)" />
      <path d="M0 90 C 520 88 1040 60 1440 14" fill="none" stroke="#d4a64a" strokeOpacity=".18" />
    </svg>
  );
}
