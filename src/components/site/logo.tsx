import type { Settings } from '@/lib/types';

/** Logo dari CMS bila sudah diunggah; jika belum, pakai emblem bawaan Pilar Inovasi Mandiri + nama perusahaan. */
export function Logo({ settings, compact = false }: { settings: Settings; compact?: boolean }) {
  if (settings.logoUrl) {
    return <img src={settings.logoUrl} alt={settings.companyName} className="h-10 w-auto" width={160} height={40} />;
  }
  return (
    <span className="flex items-center gap-2.5">
      <img src="/brand/emblem.png" alt="" aria-hidden="true" width={50} height={40} className="h-10 w-auto shrink-0" />
      {!compact && (
        <span className="font-display text-[1.02rem] font-semibold leading-tight tracking-tight text-fg">
          {settings.companyName}
        </span>
      )}
    </span>
  );
}
