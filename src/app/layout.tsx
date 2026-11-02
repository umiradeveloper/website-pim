import type { Metadata, Viewport } from 'next';
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google';
import { getSite } from '@/lib/site';
import { siteUrl } from '@/lib/utils';
import './globals.css';

const display = Archivo({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-display', display: 'swap' });
const body = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-body', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });

export const viewport: Viewport = {
  themeColor: '#0B0A08',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export async function generateMetadata(): Promise<Metadata> {
  try {
    const { settings } = await getSite();
    const title = settings.seoTitle || settings.companyName;
    return {
      metadataBase: new URL(siteUrl()),
      title: { default: title, template: `%s | ${settings.companyName}` },
      description: settings.seoDescription,
      applicationName: settings.companyName,
      icons: settings.faviconUrl ? { icon: settings.faviconUrl } : undefined,
      openGraph: {
        type: 'website',
        locale: 'id_ID',
        siteName: settings.companyName,
        title,
        description: settings.seoDescription,
        url: '/',
      },
      twitter: { card: 'summary_large_image', title, description: settings.seoDescription },
      alternates: { canonical: '/' },
    };
  } catch {
    return { title: 'Company Profile', description: 'Profil perusahaan dan layanan.' };
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
