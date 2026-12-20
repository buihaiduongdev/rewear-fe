'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { useOrderControllerShopRevenueAnalytics } from '@/shared/api/query-generated/orders/orders';
import {
  type AnalyticsRangeDays,
  RevenueAnalyticsView,
} from '@/shared/components/marketplace/RevenueAnalyticsView';

export function SellerAnalyticsSection({
  shopId,
  enabled,
}: {
  shopId: string;
  enabled: boolean;
}) {
  const [days, setDays] = useState<AnalyticsRangeDays>(30);
  const query = useOrderControllerShopRevenueAnalytics(
    shopId,
    { days },
    { query: { enabled: enabled && Boolean(shopId) } },
  );

  return (
    <RevenueAnalyticsView
      mode="seller"
      days={days}
      onDaysChange={setDays}
      data={query.data?.data ?? null}
      isLoading={!enabled || !shopId || query.isPending}
      error={query.isError ? getApiErrorMessage(query.error) : null}
      onRetry={() => void query.refetch()}
    />
  );
}
