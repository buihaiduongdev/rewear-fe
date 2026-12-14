import { Suspense } from 'react';

import { AdminUsersShopsPage } from '@/features/admin/users/components/AdminUsersShopsPage';

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AdminUsersShopsPage />
    </Suspense>
  );
}
