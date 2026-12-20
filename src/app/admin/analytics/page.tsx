import { Suspense } from 'react';

import { AdminAnalyticsPage } from '@/features/admin/analytics/components/AdminAnalyticsPage';

export default function AdminAnalyticsRoutePage() {
  return (
    <Suspense fallback={null}>
      <AdminAnalyticsPage />
    </Suspense>
  );
}
