'use client';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { AdminCategoriesPage } from '@/features/admin/components/AdminCategoriesPage';

export default function AdminCategoriesRoutePage() {
  return (
    <AdminWorkspaceLayout activeNav="categories" title="Categories">
      <AdminCategoriesPage />
    </AdminWorkspaceLayout>
  );
}
