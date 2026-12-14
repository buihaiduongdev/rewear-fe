'use client';

import { parseAsStringLiteral, useQueryState } from 'nuqs';

import { paymentControllerListRefunds } from '@/shared/api/generated/payments/payments';
import type { PaymentControllerListRefundsState } from '@/shared/api/models';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

const REFUND_FILTERS = [
  'ALL',
  'COMPLETED',
  'REVIEW_REQUIRED',
] as const satisfies readonly (PaymentControllerListRefundsState | 'ALL')[];

export function useAdminPaymentRefunds() {
  const { data: session, status } = useSession();
  const userId = session?.user?.id;
  const isAdmin =
    status === 'authenticated' &&
    !session?.error &&
    session?.user?.role === 'ADMIN' &&
    Boolean(userId);
  const [filter, setFilter] = useQueryState(
    'filter',
    parseAsStringLiteral(REFUND_FILTERS).withDefault('ALL'),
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
