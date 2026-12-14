import { Suspense } from 'react';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { AdminPayoutsPage } from '@/features/admin/payouts/components/AdminPayoutsPage';

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center">
          <span className="text-rewear-muted text-sm">
            Loading admin withdrawals…
          </span>
        </div>
      }
    >
      <AdminWorkspaceLayout activeNav="payouts" title="Withdrawals">
        <AdminPayoutsPage />
      </AdminWorkspaceLayout>
    </Suspense>
  );
}
