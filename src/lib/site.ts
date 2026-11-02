import 'server-only';
import { cache } from 'react';
import type { Division, Project, Service, SiteData } from './types';
import { DIVISIONS } from './divisions';

const API = (process.env.API_URL ?? 'http://localhost:4000').replace(/\/$/, '');

/** Fetch dari NestJS di sisi server. no-store: perubahan di CMS langsung tampil tanpa deploy ulang. */
async function get<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API}/api${path}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Gagal memuat ${path} (${res.status})`);
  return (await res.json()) as T;
}

export const getSite = cache(async (): Promise<SiteData> => {
  const data = await get<SiteData>('/public/site');
  if (!data) throw new Error('Data website tidak tersedia');
  return data;
});

export const getServices = cache(async (): Promise<Service[]> => (await get<Service[]>('/public/services')) ?? []);

export const getService = cache(async (slug: string): Promise<Service | null> => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  return get<Service>(`/public/services/${slug}`);
});

export const getProjects = cache(
  async (division?: Division, featured = false): Promise<Project[]> => {
    const qs = new URLSearchParams();
    if (division) qs.set('divisi', DIVISIONS[division].slug);
    if (featured) qs.set('featured', '1');
    const q = qs.toString();
    return (await get<Project[]>(`/public/projects${q ? `?${q}` : ''}`)) ?? [];
  },
);

export const getProject = cache(async (slug: string): Promise<Project | null> => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  return get<Project>(`/public/projects/${slug}`);
});
