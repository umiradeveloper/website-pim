'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ProjectForm } from '@/components/admin/project-form';
import { FormError, Skeleton } from '@/components/admin/ui';
import { useResource } from '@/components/admin/use-resource';
import type { Project } from '@/lib/types';

export default function EditProjectPage() {
  const { id } = useParams<{ id: string }>();
  const valid = /^\d+$/.test(id);
  const { data, error, loading } = useResource<Project>(valid ? `/admin/projects/${id}` : null);

  if (!valid || error) {
    return (
      <div className="space-y-4">
        <FormError message={error || 'Proyek tidak ditemukan.'} />
        <Link href="/admin/projects" className="text-accent hover:underline">Kembali ke daftar proyek</Link>
      </div>
    );
  }
  if (loading || !data) return <Skeleton className="h-[700px]" />;
  return <ProjectForm project={data} />;
}
