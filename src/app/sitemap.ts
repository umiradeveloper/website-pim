import type { MetadataRoute } from 'next';
import { getProjects, getServices } from '@/lib/site';
import { siteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

/** Hanya halaman publik, layanan Published & Active, dan proyek Published (draft tidak masuk sitemap). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/services`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/projects`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: 'yearly', priority: 0.7 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];
  let services: Awaited<ReturnType<typeof getServices>> = [];
  let projects: Awaited<ReturnType<typeof getProjects>> = [];
  try {
    [services, projects] = await Promise.all([getServices(), getProjects()]);
  } catch {
    services = [];
    projects = [];
  }
  return [
    ...pages,
    ...services.map((s) => ({
      url: `${base}/services/${s.slug}`,
      lastModified: new Date(s.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...projects.map((p) => ({
      url: `${base}/projects/${p.slug}`,
      lastModified: new Date(p.updatedAt),
      changeFrequency: 'yearly' as const,
      priority: 0.7,
    })),
  ];
}
