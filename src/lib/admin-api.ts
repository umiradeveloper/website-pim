'use client';

import { translateValidation } from './validation-messages';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details: string[] = [],
  ) {
    super(message);
  }
}

type Init = Omit<RequestInit, 'body'> & { json?: unknown; body?: BodyInit };

/** Client fetch untuk Admin CMS. Cookie sesi httpOnly dikirim otomatis (same-origin). */
export async function api<T>(path: string, init: Init = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      credentials: 'same-origin',
      ...rest,
      headers: { ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: json !== undefined ? JSON.stringify(json) : init.body,
    });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi Anda.');
  }

  if (res.status === 401 && !path.startsWith('/auth/login')) {
    const next = encodeURIComponent(window.location.pathname);
    window.location.href = `/admin/login?expired=1&next=${next}`;
    throw new ApiError(401, 'Sesi berakhir. Silakan login kembali.');
  }

  const data = (await res.json().catch(() => null)) as { message?: string | string[] } | null;
  if (!res.ok) {
    const msg = data?.message;
    const details = (Array.isArray(msg) ? msg : []).map(translateValidation);
    const fallback =
      res.status === 429
        ? 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.'
        : res.status >= 500 && !data
          ? 'Server sedang tidak dapat dihubungi. Coba lagi beberapa saat lagi.'
          : 'Terjadi kesalahan. Coba lagi.';
    const text = typeof msg === 'string' ? translateValidation(msg) : details[0] ?? fallback;
    throw new ApiError(res.status, text, details);
  }
  return data as T;
}

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Terjadi kesalahan.');
