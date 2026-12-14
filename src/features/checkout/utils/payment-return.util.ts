export type PaymentRefundItem = {
  id: string;
  state: string;
  amount: number;
};

function getPaymentReturnTitle({
  authLoading,
  authenticated,
  paymentId,
  error,
  state,
  pending,
  cancellationReturn,
}: {
  authLoading: boolean;
  authenticated: boolean;
  paymentId: string;
  error: boolean;
  state?: string;
  pending: boolean;
  cancellationReturn: boolean;
}): string {
  if (authLoading) return 'Loading your account';
  if (!authenticated) return 'Sign in to verify payment';
  if (!paymentId) return 'Find your payment';
  if (error) return 'Unable to verify payment';

  const titles: Record<string, string> = {
    PAID: 'Payment confirmed',
    FAILED: 'Payment was not completed',
    REFUND_REQUIRED: 'Payment needs review',
    REFUNDED: 'Payment refunded',
  };
  if (state && titles[state]) return titles[state];
  if (pending) {
    return cancellationReturn
      ? 'Checking cancellation with PayOS'
      : 'Confirming your payment';
  }
  return 'Checking payment status';
}

function getPaymentStateMessage(state?: string): {
  message: string;
  isStatus: boolean;
} | null {
  switch (state) {
    case 'PAID':
      return {
        message:
          'Your payment is verified. View your orders for the latest order details.',
        isStatus: false,
      };
    case 'FAILED':
      return {
        message:
          'The payment service reported this payment as failed. Check your orders before starting another payment.',
        isStatus: false,
      };
    case 'REFUND_REQUIRED':
      return {
        message:
          'This payment needs review and a refund may be pending. Check your orders or contact support for the refund destination and progress.',
        isStatus: true,
      };
    case 'REFUNDED':
      return {
        message:
          'The payment service reports this payment as refunded. Check your payment account and orders for details.',
        isStatus: true,
      };
    default:
      return null;
  }
}

function buildPaymentLoginUrl(
  cancellationReturn: boolean,
  paymentId: string,
): string {
  const path = cancellationReturn ? '/payment-cancel' : '/payment-result';
  const query = paymentId ? `?paymentId=${encodeURIComponent(paymentId)}` : '';
  return `/login?callbackUrl=${encodeURIComponent(`${path}${query}`)}`;
}

function buildReturnToCheckoutUrl(
  checkoutId: string,
  paymentId: string,
  cancellationReturn: boolean,
): string {
  const checkPayment = cancellationReturn
    ? `&checkPayment=${encodeURIComponent(paymentId)}`
    : '';
  return `/checkout?id=${encodeURIComponent(checkoutId)}${checkPayment}`;
}

export function derivePaymentReturnState({
  authLoading,
  authenticated,
  paymentId,
  queryIsError,
  queryIsFetching,
  reconcileIsPending,
  reconcileIsError,
  payment,
  stored,
  cancellationReturn,
  isPendingState,
}: {
  authLoading: boolean;
  authenticated: boolean;
  paymentId: string;
  queryIsError: boolean;
  queryIsFetching: boolean;
  reconcileIsPending: boolean;
  reconcileIsError: boolean;
  payment:
    | {
        state?: string;
        checkoutId?: string;
        amount: number;
        refunds?: PaymentRefundItem[];
      }
    | undefined;
  stored: { paymentId?: string; checkoutId?: string } | null;
  cancellationReturn: boolean;
  isPendingState: (state: string) => boolean;
}) {
  const state = authenticated ? payment?.state : undefined;
  const checkoutId =
    payment?.checkoutId ||
    (stored?.paymentId === paymentId ? (stored.checkoutId ?? '') : '');
  const pending = Boolean(state && isPendingState(state));
  const error = authenticated && queryIsError;
  const showRefunds = state === 'REFUND_REQUIRED' || state === 'REFUNDED';

  return {
    title: getPaymentReturnTitle({
      authLoading,
      authenticated,
      paymentId,
      error,
      state,
      pending,
      cancellationReturn,
    }),
    state,
    pending,
    error,
    stateInfo: getPaymentStateMessage(state),
    refunds: showRefunds ? (payment?.refunds ?? []) : [],
    showCheckButton:
      authenticated && Boolean(paymentId) && (pending || error || !payment),
    isCheckingStatus: queryIsFetching || reconcileIsPending,
    reconcileError: authenticated && reconcileIsError,
    showReturnToCheckout:
      authenticated && Boolean(checkoutId) && state !== 'PAID',
    loginUrl: buildPaymentLoginUrl(cancellationReturn, paymentId),
    returnToCheckoutUrl: buildReturnToCheckoutUrl(
      checkoutId,
      paymentId,
      cancellationReturn,
    ),
  };
}
