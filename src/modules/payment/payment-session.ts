import type { PaymentControllerFind200Data } from '@/shared/api/models';
import z from 'zod';

const internalPaymentIdSchema = z.uuid();

export function isInternalPaymentId(value: unknown): value is string {
  return internalPaymentIdSchema.safeParse(value).success;
}

export function resolvePaymentReturnId(
  explicitPaymentId: string | null | undefined,
  storedPaymentId: string | null | undefined,
): string {
  return [explicitPaymentId, storedPaymentId].find(isInternalPaymentId) ?? '';
}

export type OnlinePaymentProvider = 'MOMO' | 'PAYOS';
export type PaymentSession = {
  paymentId: string;
  checkoutId: string;
  provider: OnlinePaymentProvider;
  amount: number;
  verifyBeforeResume?: boolean;
};
export type PaymentAttempt = PaymentControllerFind200Data & {
  provider?: OnlinePaymentProvider;
};
export type PendingPaymentRequest = {
  provider: OnlinePaymentProvider;
  failedPaymentId?: string;
};
export const PAYMENT_POLL_INTERVAL_MS = 5000;
export const PAYMENT_POLL_LIMIT = 24;

const scopedKey = (kind: string, ...parts: string[]) =>
  `rewear:${kind}:${JSON.stringify(parts)}`;
const isProvider = (value: unknown): value is OnlinePaymentProvider =>
  value === 'MOMO' || value === 'PAYOS';
const isIdentifier = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

function persist(key: string, value: string): void {
  sessionStorage.setItem(key, value);
  if (sessionStorage.getItem(key) !== value)
    throw new Error('Payment storage could not be verified');
}

export function readPaymentSession(
  userId: string | undefined,
  checkoutId?: string,
): PaymentSession | null {
  if (!userId) return null;
  try {
    const raw = sessionStorage.getItem(scopedKey('payment-session', userId));
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<PaymentSession> | null;
    if (
      !value ||
      !isIdentifier(value.paymentId) ||
      !isIdentifier(value.checkoutId) ||
      !isProvider(value.provider) ||
      typeof value.amount !== 'number' ||
      !Number.isFinite(value.amount) ||
      value.amount < 0 ||
      (checkoutId !== undefined && value.checkoutId !== checkoutId)
    )
      return null;
    return value as PaymentSession;
  } catch {
    return null;
  }
}

export function savePaymentSession(
  userId: string,
  session: PaymentSession,
): void {
  persist(scopedKey('payment-session', userId), JSON.stringify(session));
}

export function getPaymentRequestId(
  userId: string,
  checkoutId: string,
  provider: OnlinePaymentProvider,
  failedPaymentId?: string,
): string {
  const key = scopedKey(
    'payment-request-id',
    userId,
    checkoutId,
    provider,
    failedPaymentId ?? '',
  );
  const existing = sessionStorage.getItem(key);
  if (isIdentifier(existing)) return existing;
  const requestId = crypto.randomUUID();
  persist(key, requestId);
  return requestId;
}

export function readPendingPaymentRequest(
  userId: string | undefined,
  checkoutId: string,
): PendingPaymentRequest | null {
  if (!userId) return null;
  const raw = sessionStorage.getItem(
    scopedKey('pending-payment-request', userId, checkoutId),
  );
  if (raw === null) return null;
  const value = JSON.parse(raw) as Partial<PendingPaymentRequest> | null;
  if (
    !value ||
    !isProvider(value.provider) ||
    (value.failedPaymentId !== undefined &&
      !isIdentifier(value.failedPaymentId))
  )
    throw new Error('Invalid pending payment request');
  return value as PendingPaymentRequest;
}

export function savePendingPaymentRequest(
  userId: string,
  checkoutId: string,
  request: PendingPaymentRequest,
): void {
  persist(
    scopedKey('pending-payment-request', userId, checkoutId),
    JSON.stringify(request),
  );
}

export function clearPendingPaymentRequest(
  userId: string,
  checkoutId: string,
): void {
  const key = scopedKey('pending-payment-request', userId, checkoutId);
  sessionStorage.removeItem(key);
  if (sessionStorage.getItem(key) !== null)
    throw new Error('Pending payment request could not be cleared');
}

export function safeGatewayUrl(
  value: string | null | undefined,
  provider: OnlinePaymentProvider,
): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    const hosts =
      provider === 'PAYOS'
        ? ['pay.payos.vn']
        : ['test-payment.momo.vn', 'payment.momo.vn'];
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.port ||
      !hosts.includes(url.hostname)
    )
      return null;
    return value;
  } catch {
    return null;
  }
}

export function isPendingPayment(state: string | undefined): boolean {
  return state === 'CREATING' || state === 'PENDING' || state === 'UNKNOWN';
}

export function trySavePaymentSession(
  userId: string,
  session: PaymentSession,
) {
  try {
    savePaymentSession(userId, session);
  } catch {
    // Storage may be unavailable or full; caller can still verify via return URL.
  }
}

export function redirectToExternalUrl(url: string) {
  if (typeof window !== 'undefined') {
    window.location.assign(url);
  }
}
