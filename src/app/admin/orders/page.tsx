import { Suspense } from 'react';

import { AdminOrdersPage } from '@/features/admin/orders/components/AdminOrdersPage';

export default function AdminOrdersRoutePage() {
  return (
    <Suspense fallback={null}>
      <AdminOrdersPage />
    </Suspense>
  );
}
