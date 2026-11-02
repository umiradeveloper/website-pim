import type { Division } from './types';

/** Satu sumber kebenaran untuk nama, slug URL, warna, dan teks tiap divisi. */
export const DIVISIONS: Record<
  Division,
  { key: Division; label: string; slug: 'teknologi' | 'konstruksi'; tagline: string; text: string; chip: string }
> = {
  TECHNOLOGY: {
    key: 'TECHNOLOGY',
    label: 'Teknologi',
    slug: 'teknologi',
    tagline: 'Jaringan, sistem gedung, dan aplikasi',
    text: 'text-tech',
    chip: 'border-tech/40 bg-tech/10 text-tech',
  },
  CONSTRUCTION: {
    key: 'CONSTRUCTION',
    label: 'Konstruksi',
    slug: 'konstruksi',
    tagline: 'Gedung, MEP, desain, dan perencanaan',
    text: 'text-signal',
    chip: 'border-signal/40 bg-signal/10 text-signal',
  },
};

export const DIVISION_LIST = [DIVISIONS.CONSTRUCTION, DIVISIONS.TECHNOLOGY];

export const divisionFromSlug = (slug?: string | string[] | null): Division | undefined =>
  slug === 'teknologi' ? 'TECHNOLOGY' : slug === 'konstruksi' ? 'CONSTRUCTION' : undefined;
