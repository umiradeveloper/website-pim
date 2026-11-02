export type PublishStatus = 'DRAFT' | 'PUBLISHED';
export type Division = 'TECHNOLOGY' | 'CONSTRUCTION';
export type MessageStatus = 'NEW' | 'IN_PROGRESS' | 'REPLIED' | 'CLOSED';

export interface Settings {
  companyName: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  mapsUrl: string;
  whatsappNumber: string;
  whatsappMessage: string;
  instagramUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  footerText: string;
  seoTitle: string;
  seoDescription: string;
  privacyPolicy: string;
  logoMediaId: number | null;
  faviconMediaId: number | null;
  logoUrl: string | null;
  faviconUrl: string | null;
}

export interface Hero {
  eyebrow: string;
  headline: string;
  highlight: string;
  subheadline: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  imageId: number | null;
  imageUrl: string | null;
  imageAlt: string;
}

export interface Advantage {
  title: string;
  description: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface Profile {
  description: string;
  history: string;
  vision: string;
  missions: string[];
  advantages: Advantage[];
  stats: Stat[];
}

export interface SiteData {
  settings: Settings;
  hero: Hero | null;
  profile: Profile | null;
}

export interface Service {
  id: number;
  name: string;
  slug: string;
  division: Division;
  shortDescription: string;
  description: string;
  icon: string;
  imageId: number | null;
  imageUrl: string | null;
  imageAlt: string;
  status: PublishStatus;
  isActive: boolean;
  sortOrder: number;
  metaTitle: string | null;
  metaDescription: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: number;
  name: string;
  slug: string;
  division: Division;
  client: string;
  location: string;
  year: number;
  contractValue: string | null;
  summary: string;
  description: string;
  imageId: number | null;
  imageUrl: string | null;
  imageAlt: string;
  status: PublishStatus;
  isFeatured: boolean;
  sortOrder: number;
  metaTitle: string | null;
  metaDescription: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MediaItem {
  id: number;
  storageName: string;
  originalName: string;
  mimeType: string;
  size: number;
  alt: string;
  url: string;
  usedBy: string[];
  createdAt: string;
}

export interface MessageSummary {
  id: number;
  name: string;
  email: string;
  subject: string;
  status: MessageStatus;
  createdAt: string;
  reference?: string;
}

export interface MessageDetail extends MessageSummary {
  phone: string | null;
  message: string;
  internalNote: string | null;
  updatedAt: string;
  reference: string;
}
