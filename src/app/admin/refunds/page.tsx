import { Suspense } from 'react';

import { AdminPaymentRefundsPage } from '@/features/admin/refunds/components/AdminPaymentRefundsPage';

export default function Page() {
  return (
    <Suspense
      fallback={
        <p role="status" className="p-8">
          Loading payment refunds…
        </p>
      }
    >
      <AdminPaymentRefundsPage />
    </Suspense>
  );
}
