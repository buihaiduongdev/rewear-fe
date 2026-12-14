'use client';

import { Suspense } from 'react';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { AdminProductModerationPage } from '@/features/admin/components/AdminProductModerationPage';

export default function AdminProductsRoutePage() {
  return (
    <AdminWorkspaceLayout activeNav="products" title="Product moderation">
      <Suspense fallback={null}>
        <AdminProductModerationPage />
      </Suspense>
    </AdminWorkspaceLayout>
  );
}
