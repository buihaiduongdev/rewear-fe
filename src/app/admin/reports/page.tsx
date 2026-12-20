import { Suspense } from 'react';

import { AdminReportsPage } from '@/features/admin/reports/components/AdminReportsPage';

export default function AdminReportsRoutePage() {
  return (
    <Suspense fallback={null}>
      <AdminReportsPage />
    </Suspense>
  );
}
