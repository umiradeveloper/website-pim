'use client';

import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { createContext, useCallback, useContext, useState } from 'react';
import { cn } from '@/lib/utils';

type Toast = { id: number; type: 'success' | 'error'; text: string };
const Ctx = createContext<(type: Toast['type'], text: string) => void>(() => undefined);

export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((type: Toast['type'], text: string) => {
    const id = Date.now() + Math.random();
    setItems((t) => [...t, { id, type, text }]);
    setTimeout(() => setItems((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);

  return (
    <Ctx.Provider value={push}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed z-[100] flex w-[min(380px,calc(100vw-32px))] flex-col gap-2"
        style={{ right: 'max(16px, env(safe-area-inset-right, 0px))', bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))' }}
      >
        {items.map((t) => (
          <div
            key={t.id}
            role={t.type === 'error' ? 'alert' : 'status'}
            className={cn(
              'pointer-events-auto flex animate-fade-up items-start gap-3 rounded-xl border bg-panel2 px-4 py-3 text-sm shadow-2xl',
              t.type === 'success' ? 'border-ok/40' : 'border-bad/50',
            )}
          >
            {t.type === 'success' ? (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />
            ) : (
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-bad" aria-hidden="true" />
            )}
            <p className="flex-1 text-fg">{t.text}</p>
            <button
              type="button"
              aria-label="Tutup notifikasi"
              onClick={() => setItems((all) => all.filter((x) => x.id !== t.id))}
              className="text-dim hover:text-fg"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
