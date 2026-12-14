import { Suspense } from 'react';

import { AdminDisputesPage } from '@/features/admin/disputes/components/AdminDisputesPage';

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AdminDisputesPage />
    </Suspense>
  );
}
