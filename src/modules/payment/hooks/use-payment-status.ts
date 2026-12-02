'use client';

import { useEffect } from 'react';

import { getCartControllerFindMineQueryKey } from '@/shared/api/query-generated/cart/cart';
import {
  paymentControllerReconcile,
  usePaymentControllerFind,
  usePaymentControllerReconcile,
} from '@/shared/api/query-generated/payments/payments';
import { clearActiveCheckout } from '@/shared/utils/checkout-session';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

import {
  isInternalPaymentId,
  isPendingPayment,
  PAYMENT_POLL_INTERVAL_MS,
  PAYMENT_POLL_LIMIT,
} from '../payment-session';

export function usePaymentStatus(
  paymentId: string,
  cancellationReturn = false,
) {
  const { data: session, status } = useSession();
  const userId = session?.user?.id;
  const authenticated =
    status === 'authenticated' && !session?.error && Boolean(userId);
  const client = useQueryClient();
  const internalId = isInternalPaymentId(paymentId) ? paymentId : '';
  const query = usePaymentControllerFind(internalId, {
    query: {
      queryKey: ['payment-status', userId, internalId],
      enabled: authenticated && Boolean(internalId),
      retry: false,
      placeholderData: undefined,
      ...(cancellationReturn
        ? {
            queryFn: ({ signal }) =>
              paymentControllerReconcile(internalId, undefined, signal),
          }
        : {}),
      refetchInterval: (current) => {
        const state = current.state.data?.data?.state;
        return authenticated &&
          current.state.dataUpdateCount + current.state.errorUpdateCount <
            PAYMENT_POLL_LIMIT &&
          (!state || isPendingPayment(state)) &&
          !current.state.error
          ? PAYMENT_POLL_INTERVAL_MS
          : false;
      },
    },
  });
  const reconcile = usePaymentControllerReconcile({
    mutation: {
      meta: { skipSuccessToast: true, skipErrorToast: true },
      onSuccess: () => {
        if (authenticated) void query.refetch();
      },
    },
  });
  const payment = authenticated && internalId ? query.data?.data : undefined;
  useEffect(() => {
    if (!authenticated || !userId || payment?.state !== 'PAID') return;
    clearActiveCheckout(payment.checkoutId);
    const keys = [
      ['buyer-orders', userId],
      [...getCartControllerFindMineQueryKey(), userId],
      ['/api/checkouts', payment.checkoutId, userId],
      ['/api/wallet/mine', userId],
      ['/api/coins/balance', userId],
      ['wallet', 'mine', userId],
      ['coins', 'balance', userId],
      ['coins', 'history', userId],
    ];
    keys.forEach((queryKey) => {
      void client.invalidateQueries({ queryKey });
    });
  }, [authenticated, client, payment?.state, payment?.checkoutId, userId]);
  return {
    payment,
    query,
    reconcile,
    userId,
    authenticated,
    authLoading: status === 'loading',
  };
}
