'use client';

import { useEffect, useRef, useState } from 'react';

import { useRouter, useSearchParams } from 'next/navigation';

import { usePaymentStatus } from '@/modules/payment/hooks/use-payment-status';
import {
  isPendingPayment,
  readPaymentSession,
  resolvePaymentReturnId,
  trySavePaymentSession,
} from '@/modules/payment/payment-session';
import type { PolicyModalType } from '@/shared/components/marketplace/PolicyModals';
import { useSession } from 'next-auth/react';

import { derivePaymentReturnState } from '../utils/payment-return.util';

export function usePaymentReturn(cancellationReturn: boolean) {
  const router = useRouter();
  const params = useSearchParams();
  const { data: session, status } = useSession();
  const [policyModal, setPolicyModal] = useState<PolicyModalType>(null);
  const checkedCancellation = useRef('');

  const userId = session?.user?.id;
  const stored =
    status === 'authenticated' && !session?.error
      ? readPaymentSession(userId, params.get('checkoutId') || undefined)
      : null;

  const rawMethod = !cancellationReturn ? params.get('method') : null;
  const directMethod =
    rawMethod === 'WALLET' || rawMethod === 'COD' ? rawMethod : null;
  const rawAmount = Number(params.get('amount'));
  const directAmount =
    Number.isFinite(rawAmount) && rawAmount >= 0 ? rawAmount : null;

  // PayOS `id` is its payment-link identifier, not Rewear's payment UUID.
  const paymentId = directMethod
    ? ''
    : resolvePaymentReturnId(params.get('paymentId'), stored?.paymentId);

  const { payment, query, reconcile, authenticated, authLoading } =
    usePaymentStatus(paymentId, cancellationReturn);

  useEffect(() => {
    if (!cancellationReturn || !authenticated || !userId || !paymentId) return;
    const key = `${userId}:${paymentId}`;
    if (checkedCancellation.current === key) return;
    checkedCancellation.current = key;

    const saved = readPaymentSession(userId);
    if (saved?.paymentId === paymentId && saved.provider === 'PAYOS') {
      trySavePaymentSession(userId, { ...saved, verifyBeforeResume: true });
    }
  }, [authenticated, cancellationReturn, paymentId, userId]);

  const derived = derivePaymentReturnState({
    authLoading,
    authenticated,
    paymentId,
    queryIsError: query.isError,
    queryIsFetching: query.isFetching,
    reconcileIsPending: reconcile.isPending,
    reconcileIsError: reconcile.isError,
    payment,
    stored,
    cancellationReturn,
    isPendingState: isPendingPayment,
  });

  const handleSearch = (value: string) => {
    router.push(`/products?search=${encodeURIComponent(value)}`);
  };

  const handleCheckStatus = () => {
    if (!paymentId) return;
    reconcile.mutate({ id: paymentId });
  };

  if (directMethod && authenticated) {
    return {
      ...derived,
      title: directMethod === 'COD' ? 'Order placed' : 'Payment confirmed',
      state: 'PAID' as const,
      pending: false,
      error: false,
      showCheckButton: false,
      showReturnToCheckout: false,
      stateInfo: {
        message:
          directMethod === 'COD'
            ? 'Your Cash on Delivery order has been placed. View your orders for the latest status.'
            : 'Your wallet payment is confirmed. View your orders for the latest order details.',
        isStatus: false,
      },
      authLoading,
      authenticated,
      paymentId: directMethod,
      payment: directAmount !== null ? { amount: directAmount } : undefined,
      isReconcilePending: false,
      policyModal,
      setPolicyModal,
      handleSearch,
      handleCheckStatus,
    };
  }

  return {
    ...derived,
    authLoading,
    authenticated,
    paymentId,
    payment,
    isReconcilePending: reconcile.isPending,
    policyModal,
    setPolicyModal,
    handleSearch,
    handleCheckStatus,
  };
}
