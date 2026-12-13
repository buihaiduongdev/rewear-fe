'use client';

import { useState } from 'react';

import {
  adminPaymentRefundApi,
  type RefundState,
} from '@/modules/payment/admin-refunds-api';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export function useAdminPaymentRefunds() {
  const { data: session, status } = useSession();
  const userId = session?.user?.id;
  const isAdmin =
    status === 'authenticated' &&
    !session?.error &&
    session?.user?.role === 'ADMIN' &&
    Boolean(userId);
  const [filter, setFilter] = useState<RefundState | 'ALL'>('ALL');
  const query = useQuery({
    queryKey: ['admin-payment-refunds', userId, filter],
    queryFn: ({ signal }) =>
      adminPaymentRefundApi.list(filter === 'ALL' ? undefined : filter, signal),
    enabled: isAdmin,
    retry: false,
    meta: { skipErrorToast: true },
  });
  return {
    query,
    filter,
    setFilter,
    refunds: isAdmin ? (query.data?.data.refunds ?? []) : [],
  };
}
