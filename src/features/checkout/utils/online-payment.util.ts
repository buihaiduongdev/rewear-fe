import {
  type PaymentAttempt,
  type PaymentSession,
  type PendingPaymentRequest,
  readPaymentSession,
  readPendingPaymentRequest,
} from '@/modules/payment/payment-session';
import { formatPrice } from '@/shared/utils/product';

export type PaymentRecord = {
  userId: string;
  checkoutId: string;
  session: PaymentSession | null;
  request: PendingPaymentRequest | null;
};

export function readStoredPaymentRecord(
  userId: string | undefined,
  checkoutId: string,
) {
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
}

export function isValidCreatedPayment(
  payment: { id?: string; checkoutId?: string; amount: number },
  checkoutId: string,
): boolean {
  return Boolean(
    payment.id &&
      payment.checkoutId === checkoutId &&
      Number.isSafeInteger(payment.amount) &&
      payment.amount > 0,
  );
}

export function buildPaymentActionLabel({
  locked,
  pendingRequest,
  pointer,
  attempt,
  reservationActive,
  verificationRequired,
}: {
  locked: boolean;
  pendingRequest: PendingPaymentRequest | null;
  pointer: PaymentSession | null;
  attempt: PaymentAttempt | undefined;
  reservationActive: boolean;
  verificationRequired: boolean;
}): string | undefined {
  if (!locked) return undefined;
  if (pendingRequest && !pointer) {
    return `Check existing ${pendingRequest.provider} payment`;
  }
  if (
    attempt?.state === 'PENDING' &&
    pointer &&
    reservationActive &&
    !verificationRequired
  ) {
    return `Continue via ${pointer.provider} · ${formatPrice(attempt.amount)}`;
  }
  return 'Check payment status';
}
