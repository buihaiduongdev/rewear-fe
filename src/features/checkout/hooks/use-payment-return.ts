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

  // PayOS `id` is its payment-link identifier, not Rewear's payment UUID.
  const paymentId = resolvePaymentReturnId(
    params.get('paymentId'),
    stored?.paymentId,
  );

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
