'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ServiceForm } from '@/components/admin/service-form';
import { FormError, Skeleton } from '@/components/admin/ui';
import { useResource } from '@/components/admin/use-resource';
import type { Service } from '@/lib/types';

export default function EditServicePage() {
  const { id } = useParams<{ id: string }>();
  const valid = /^\d+$/.test(id);
  const { data, error, loading } = useResource<Service>(valid ? `/admin/services/${id}` : null);

  if (!valid || error) {
    return (
      <div className="space-y-4">
        <FormError message={error || 'Layanan tidak ditemukan.'} />
        <Link href="/admin/services" className="text-accent hover:underline">Kembali ke daftar layanan</Link>
      </div>
    );
  }
  if (loading || !data) return <Skeleton className="h-[700px]" />;
  return <ServiceForm service={data} />;
}
