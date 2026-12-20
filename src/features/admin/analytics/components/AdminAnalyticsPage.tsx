'use client';

import { useState } from 'react';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { useOrderControllerAdminRevenueAnalytics } from '@/shared/api/query-generated/orders/orders';
import {
  type AnalyticsRangeDays,
  RevenueAnalyticsView,
} from '@/shared/components/marketplace/RevenueAnalyticsView';

export function AdminAnalyticsPage() {
  const [days, setDays] = useState<AnalyticsRangeDays>(30);
  const query = useOrderControllerAdminRevenueAnalytics({ days });

  return (
    <AdminWorkspaceLayout activeNav="analytics" title="Analytics">
      <RevenueAnalyticsView
        mode="admin"
        days={days}
        onDaysChange={setDays}
        data={query.data?.data ?? null}
        isLoading={query.isPending}
        error={query.isError ? getApiErrorMessage(query.error) : null}
        onRetry={() => void query.refetch()}
      />
    </AdminWorkspaceLayout>
  );
}
