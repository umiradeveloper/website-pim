'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } catch {
          /* clipboard tidak tersedia — teks tetap bisa diseleksi manual */
        }
      }}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line2 text-dim transition hover:border-accent hover:text-accent"
      aria-label={done ? `${label} tersalin` : `Salin ${label}`}
    >
      {done ? <Check size={15} className="text-ok" /> : <Copy size={15} />}
    </button>
  );
}
