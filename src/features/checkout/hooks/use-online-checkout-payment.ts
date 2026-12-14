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
  readPendingPaymentRequest,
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
import { clearActiveCheckout } from '@/shared/utils/checkout-session';
import { formatPrice } from '@/shared/utils/product';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import ms from 'ms';

import { isDefinitivePaymentRejection } from '../utils/payment-rejection';

const GATEWAY_REQUEST_TIMEOUT = ms('45s');

type PaymentRecord = {
  userId: string;
  checkoutId: string;
  session: PaymentSession | null;
  request: PendingPaymentRequest | null;
};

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
  const stored = useMemo(() => {
    try {
      return {
        session: readPaymentSession(userId, checkoutId),
        request: readPendingPaymentRequest(userId, checkoutId),
        error: '',
      };
    } catch {
      return {
        session: null,
        request: null,
        error:
          'Payment session cannot be read. Restore browser storage before paying.',
      };
    }
  }, [userId, checkoutId]);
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
    clearActiveCheckout(attempt.checkoutId);
    void client.invalidateQueries({
      queryKey: [...getCartControllerFindMineQueryKey(), userId],
    });
    void client.invalidateQueries({ queryKey: ['buyer-orders', userId] });
    void client.invalidateQueries({
      queryKey: ['/api/checkouts', checkoutId, userId],
    });
    void client.invalidateQueries({ queryKey: ['/api/coins/balance', userId] });
  }, [attempt?.checkoutId, attempt?.state, checkoutId, client, userId]);

  const resultUrl = (id: string) =>
    `/payment-result?paymentId=${encodeURIComponent(id)}`;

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
    if (!url)
      throw new Error(
        'Payment gateway URL is unavailable or invalid. Check payment status before trying again.',
      );
    // Fail closed even when the previous create response was already kept in memory.
    savePaymentSession(userId, session);
    clearPendingPaymentRequest(userId, checkoutId);
    setMemory({ userId, checkoutId, session, request: null });
    redirectToExternalUrl(url);
  };

  const submit = async (selectedProvider: OnlinePaymentProvider) => {
    if (busyRef.current || !authenticated || !userId || stored.error) return;
    busyRef.current = true;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (pointer && attempt?.state !== 'FAILED') {
        const saved = readPaymentSession(userId, checkoutId);
        const verify =
          verificationRequired ||
          (saved?.paymentId === pointer.paymentId &&
            saved.verifyBeforeResume === true);
        if (verify) {
          const response = await paymentControllerReconcile(pointer.paymentId);
          await client.cancelQueries({ queryKey, exact: true });
          client.setQueryData(queryKey, response);
          const current = identityRef.current;
          if (
            current.userId !== userId ||
            current.checkoutId !== checkoutId ||
            !current.authenticated
          )
            return;
          if (response.data.state === 'FAILED') {
            setNotice(
              'The previous payment ended. You can try again if your reservation is still active.',
            );
          } else if (isPendingPayment(response.data.state)) {
            setNotice(
              'PayOS has not confirmed the cancellation yet. Check the payment status again shortly.',
            );
          } else {
            router.push(resultUrl(pointer.paymentId));
          }
          return;
        }
        if (!attempt || query.isError || query.isFetching) {
          router.push(resultUrl(pointer.paymentId));
          return;
        }
        if (!reservationActive) {
          router.push(resultUrl(pointer.paymentId));
          return;
        }
        continueAttempt(attempt, pointer);
        return;
      }
      if (!pendingRequest && !canCreate) return;
      const request: PendingPaymentRequest = pendingRequest ?? {
        provider: selectedProvider,
        ...(attempt?.state === 'FAILED' ? { failedPaymentId: attempt.id } : {}),
      };
      const requestId = getPaymentRequestId(
        userId,
        checkoutId,
        request.provider,
        request.failedPaymentId,
      );
      savePendingPaymentRequest(userId, checkoutId, request);
      setMemory({ userId, checkoutId, session: pointer, request });
      const response = await paymentControllerCreate(
        checkoutId,
        { requestId },
        { timeout: GATEWAY_REQUEST_TIMEOUT },
      );
      const payment = response.data;
      const validPayment =
        payment.id &&
        payment.checkoutId === checkoutId &&
        Number.isSafeInteger(payment.amount) &&
        payment.amount > 0;
      if (!validPayment)
        throw new Error(
          'Payment response requires review. Retry the same request to check its status.',
        );
      const session: PaymentSession = {
        paymentId: payment.id,
        checkoutId,
        provider: request.provider,
        amount: payment.amount,
      };
      client.setQueryData(['payment-status', userId, payment.id], response);
      setMemory({ userId, checkoutId, session, request });
      savePaymentSession(userId, session);
      clearPendingPaymentRequest(userId, checkoutId);
      setMemory({ userId, checkoutId, session, request: null });
      const identity = identityRef.current;
      if (
        !identity.authenticated ||
        identity.userId !== userId ||
        identity.checkoutId !== checkoutId
      )
        return;
      if (payment.state === 'PENDING' && payment.amount !== expectedTotal) {
        setNotice(
          'The payment amount changed. Review the server amount below before continuing.',
        );
        return;
      }
      continueAttempt(payment, session);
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

  const actionLabel = locked
    ? pendingRequest && !pointer
      ? `Check existing ${pendingRequest.provider} payment`
      : attempt?.state === 'PENDING' &&
          pointer &&
          reservationActive &&
          !verificationRequired
        ? `Continue via ${pointer.provider} · ${formatPrice(attempt.amount)}`
        : 'Check payment status'
    : undefined;

  return {
    submit,
    busy,
    locked,
    hasExisting,
    actionLabel,
    canSubmit: authenticated && !busy && !stored.error && !query.isFetching,
    error: error || stored.error,
    notice,
  };
}
