import type { Metadata } from 'next';
import { ToastProvider } from '@/components/admin/toast';

export const metadata: Metadata = {
  title: { default: 'Admin CMS', template: '%s · Admin CMS' },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}
