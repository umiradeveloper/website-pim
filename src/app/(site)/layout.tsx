import { SiteEffects } from '@/components/site/effects';
import { Footer } from '@/components/site/footer';
import { Header } from '@/components/site/header';
import { WhatsAppFloat } from '@/components/site/whatsapp-button';
import { getServices, getSite } from '@/lib/site';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [{ settings }, services] = await Promise.all([getSite(), getServices()]);
  return (
    <>
      <Header settings={settings} />
      <main id="konten">{children}</main>
      <Footer settings={settings} services={services} />
      <WhatsAppFloat number={settings.whatsappNumber} message={settings.whatsappMessage} />
      <SiteEffects />
    </>
  );
}
