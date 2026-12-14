'use client';

import { Suspense } from 'react';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { AdminCategoriesPage } from '@/features/admin/components/AdminCategoriesPage';

export default function AdminCategoriesRoutePage() {
  return (
    <AdminWorkspaceLayout activeNav="categories" title="Categories">
      <Suspense fallback={null}>
        <AdminCategoriesPage />
      </Suspense>
    </AdminWorkspaceLayout>
  );
}
