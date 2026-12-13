'use client';

import { useState } from 'react';

import { paymentControllerListRefunds } from '@/shared/api/generated/payments/payments';
import type { PaymentControllerListRefundsState } from '@/shared/api/models';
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
  const [filter, setFilter] = useState<PaymentControllerListRefundsState | 'ALL'>(
    'ALL',
  );
  const query = useQuery({
    queryKey: ['admin-payment-refunds', userId, filter],
    queryFn: ({ signal }) =>
      paymentControllerListRefunds(
        filter === 'ALL' ? undefined : { state: filter },
        { signal },
      ),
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
