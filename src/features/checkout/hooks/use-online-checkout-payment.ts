'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import { useRouter } from 'next/navigation';

import {
  clearPendingPaymentRequest,
  getPaymentRequestId,
  isPendingPayment,
  type OnlinePaymentProvider,
  PAYMENT_POLL_INTERVAL_MS,
  PAYMENT_POLL_LIMIT,
  type PaymentAttempt,
  type PaymentSession,
  type PendingPaymentRequest,
  readPaymentSession,
  redirectToExternalUrl,
  safeGatewayUrl,
  savePaymentSession,
  savePendingPaymentRequest,
} from '@/modules/payment/payment-session';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { getCartControllerFindMineQueryKey } from '@/shared/api/query-generated/cart/cart';
import {
  paymentControllerCreate,
  paymentControllerFind,
  paymentControllerReconcile,
} from '@/shared/api/query-generated/payments/payments';
import { activeCheckoutQueryKey } from '@/shared/utils/checkout-session';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import ms from 'ms';

import {
  buildPaymentActionLabel,
  isValidCreatedPayment,
  type PaymentRecord,
  readStoredPaymentRecord,
} from '../utils/online-payment.util';
import { isDefinitivePaymentRejection } from '../utils/payment-rejection';

const GATEWAY_REQUEST_TIMEOUT = ms('45s');

const resultUrl = (id: string) =>
  `/payment-result?paymentId=${encodeURIComponent(id)}`;

export function useOnlineCheckoutPayment({
  userId,
  authenticated,
  checkoutId,
  expectedTotal,
  canCreate,
  reservationActive = true,
  checkPaymentId,
}: {
  userId?: string;
  authenticated: boolean;
  checkoutId: string;
  expectedTotal: number;
  canCreate: boolean;
  reservationActive?: boolean;
  checkPaymentId?: string | null;
}) {
  const router = useRouter();
  const client = useQueryClient();
  const busyRef = useRef(false);
  const identityRef = useRef({ userId, checkoutId, authenticated });
  useEffect(() => {
    identityRef.current = { userId, checkoutId, authenticated };
  }, [userId, checkoutId, authenticated]);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [memory, setMemory] = useState<PaymentRecord | null>(null);

  const stored = useMemo(
    () => readStoredPaymentRecord(userId, checkoutId),
    [userId, checkoutId],
  );
  const record =
    memory && memory.userId === userId && memory.checkoutId === checkoutId
      ? memory
      : stored;
  const pointer = record.session;
  const pendingRequest = record.request;
  const paymentId = pointer?.paymentId ?? '';
  const verificationRequired = Boolean(
    pointer &&
    (pointer.verifyBeforeResume === true ||
      checkPaymentId === pointer.paymentId),
  );
  const queryKey = ['payment-status', userId, paymentId];
  const query = useQuery({
    queryKey,
    queryFn: () => paymentControllerFind(paymentId),
    enabled: authenticated && Boolean(paymentId),
    retry: false,
    staleTime: PAYMENT_POLL_INTERVAL_MS,
    refetchInterval: (current) =>
      !current.state.error &&
      isPendingPayment(current.state.data?.data.state) &&
      current.state.dataUpdateCount + current.state.errorUpdateCount <
        PAYMENT_POLL_LIMIT
        ? PAYMENT_POLL_INTERVAL_MS
        : false,
  });
  const attempt = query.data?.data as PaymentAttempt | undefined;
  const hasExisting = Boolean(pointer || pendingRequest);
  const locked = Boolean(
    pendingRequest || (pointer && attempt?.state !== 'FAILED'),
  );

  useEffect(() => {
    if (attempt?.state !== 'PAID' || !userId) return;
    void client.invalidateQueries({
      queryKey: activeCheckoutQueryKey(userId),
    });
    void client.invalidateQueries({
      queryKey: [...getCartControllerFindMineQueryKey(), userId],
    });
    void client.invalidateQueries({ queryKey: ['buyer-orders', userId] });
    void client.invalidateQueries({
      queryKey: ['/api/checkouts', checkoutId, userId],
    });
    void client.invalidateQueries({ queryKey: ['/api/coins/balance', userId] });
  }, [attempt?.checkoutId, attempt?.state, checkoutId, client, userId]);

  const isSameIdentity = (targetUserId: string) => {
    const current = identityRef.current;
    return (
      current.authenticated &&
      current.userId === targetUserId &&
      current.checkoutId === checkoutId
    );
  };

  const continueAttempt = (
    payment: PaymentAttempt,
    session: PaymentSession,
  ) => {
    if (!userId) throw new Error('Sign in before checking payment.');
    if (payment.state !== 'PENDING') {
      router.push(resultUrl(payment.id));
      return;
    }
    const url = safeGatewayUrl(payment.payUrl, session.provider);
    if (!url) {
      throw new Error(
        'Payment gateway URL is unavailable or invalid. Check payment status before trying again.',
      );
    }
    savePaymentSession(userId, session);
    clearPendingPaymentRequest(userId, checkoutId);
    setMemory({ userId, checkoutId, session, request: null });
    redirectToExternalUrl(url);
  };

  const handleExistingAttempt = async (
    activeUserId: string,
    activePointer: PaymentSession,
  ) => {
    const saved = readPaymentSession(activeUserId, checkoutId);
    const verify =
      verificationRequired ||
      (saved?.paymentId === activePointer.paymentId &&
        saved.verifyBeforeResume === true);

    if (verify) {
      const response = await paymentControllerReconcile(
        activePointer.paymentId,
      );
      await client.cancelQueries({ queryKey, exact: true });
      client.setQueryData(queryKey, response);
      if (!isSameIdentity(activeUserId)) return;
      if (response.data.state === 'FAILED') {
        setNotice(
          'The previous payment ended. You can try again if your reservation is still active.',
        );
      } else if (isPendingPayment(response.data.state)) {
        setNotice(
          'PayOS has not confirmed the cancellation yet. Check the payment status again shortly.',
        );
      } else {
        router.push(resultUrl(activePointer.paymentId));
      }
      return;
    }

    if (!attempt || query.isError || query.isFetching || !reservationActive) {
      router.push(resultUrl(activePointer.paymentId));
      return;
    }
    continueAttempt(attempt, activePointer);
  };

  const createNewAttempt = async (
    activeUserId: string,
    selectedProvider: OnlinePaymentProvider,
  ) => {
    if (!pendingRequest && !canCreate) return;
    const request: PendingPaymentRequest = pendingRequest ?? {
      provider: selectedProvider,
      ...(attempt?.state === 'FAILED' ? { failedPaymentId: attempt.id } : {}),
    };
    const requestId = getPaymentRequestId(
      activeUserId,
      checkoutId,
      request.provider,
      request.failedPaymentId,
    );
    savePendingPaymentRequest(activeUserId, checkoutId, request);
    setMemory({ userId: activeUserId, checkoutId, session: pointer, request });

    const response = await paymentControllerCreate(
      checkoutId,
      { requestId },
      { timeout: GATEWAY_REQUEST_TIMEOUT },
    );
    const payment = response.data;
    if (!isValidCreatedPayment(payment, checkoutId)) {
      throw new Error(
        'Payment response requires review. Retry the same request to check its status.',
      );
    }
    const session: PaymentSession = {
      paymentId: payment.id,
      checkoutId,
      provider: request.provider,
      amount: payment.amount,
    };
    client.setQueryData(['payment-status', activeUserId, payment.id], response);
    setMemory({ userId: activeUserId, checkoutId, session, request });
    savePaymentSession(activeUserId, session);
    clearPendingPaymentRequest(activeUserId, checkoutId);
    setMemory({ userId: activeUserId, checkoutId, session, request: null });

    if (!isSameIdentity(activeUserId)) return;
    if (payment.state === 'PENDING' && payment.amount !== expectedTotal) {
      setNotice(
        'The payment amount changed. Review the server amount below before continuing.',
      );
      return;
    }
    continueAttempt(payment, session);
  };

  const submit = async (selectedProvider: OnlinePaymentProvider) => {
    if (busyRef.current || !authenticated || !userId || stored.error) return;
    busyRef.current = true;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (pointer && attempt?.state !== 'FAILED') {
        await handleExistingAttempt(userId, pointer);
        return;
      }
      await createNewAttempt(userId, selectedProvider);
    } catch (cause) {
      if (!pendingRequest && isDefinitivePaymentRejection(cause)) {
        try {
          clearPendingPaymentRequest(userId, checkoutId);
          setMemory({ userId, checkoutId, session: pointer, request: null });
        } catch {
          // Keep the marker when its removal cannot be verified.
        }
      }
      setError(getApiErrorMessage(cause));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return {
    submit,
    busy,
    locked,
    hasExisting,
    actionLabel: buildPaymentActionLabel({
      locked,
      pendingRequest,
      pointer,
      attempt,
      reservationActive,
      verificationRequired,
    }),
    canSubmit: authenticated && !busy && !stored.error && !query.isFetching,
    error: error || stored.error,
    notice,
  };
}
