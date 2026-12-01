import type {
  CheckoutControllerFind200,
  PaymentControllerCreate200Data,
} from '@/shared/api/models';
import { orvalRequest } from '@/shared/api/orval-request';
import { paymentControllerCreate } from '@/shared/api/query-generated/payments/payments';
import ms from 'ms';

export type PaymentAttemptView = PaymentControllerCreate200Data & {
  provider?: 'MOMO' | 'PAYOS';
};

type ApiEnvelope<T> = {
  statusCode: number;
  message: string;
  data: T;
};

export type CoinBalanceData = {
  balance: number;
  heldBalance: number;
};

export type WalletCheckoutHoldData = {
  id: string;
  checkoutId: string;
  amount: number;
  state: 'HELD' | 'CAPTURED' | 'RELEASED' | 'EXPIRED';
  expiresAt: string;
  capturedAt: string | null;
  releasedAt: string | null;
};

export type CheckoutWithCoinsData = CheckoutControllerFind200['data'] & {
  coinDiscount?: number;
  deliveryAddressId?: string;
};

export function changeCheckoutAddress(checkoutId: string, addressId: string) {
  return orvalRequest<ApiEnvelope<CheckoutWithCoinsData>>({
    url: `/api/checkouts/${checkoutId}/address`,
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    data: { addressId },
  });
}

const GATEWAY_REQUEST_TIMEOUT = ms('45s');

export function createMomoPayment(checkoutId: string, requestId: string) {
  return paymentControllerCreate(
    checkoutId,
    { requestId },
    { timeout: GATEWAY_REQUEST_TIMEOUT },
  ) as Promise<ApiEnvelope<PaymentAttemptView>>;
}

export function createPayosPayment(checkoutId: string, requestId: string) {
  return orvalRequest<ApiEnvelope<PaymentAttemptView>>({
    url: `/api/checkouts/${checkoutId}/payments/payos`,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: { requestId },
    timeout: GATEWAY_REQUEST_TIMEOUT,
  });
}

export function fetchCoinBalance() {
  return orvalRequest<ApiEnvelope<CoinBalanceData>>({
    url: '/api/coins/balance',
    method: 'GET',
  });
}

export function selectCheckoutCoins(
  checkoutId: string,
  body: { requestId: string; amount: number },
) {
  return orvalRequest<ApiEnvelope<CheckoutWithCoinsData>>({
    url: `/api/checkouts/${checkoutId}/coins`,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
  });
}

export function reserveWalletCheckout(
  checkoutId: string,
  body: { expectedTotal: number },
) {
  return orvalRequest<ApiEnvelope<WalletCheckoutHoldData>>({
    url: `/api/checkouts/${checkoutId}/payments/wallet`,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
  });
}

export function confirmWalletCheckout(holdId: string) {
  return orvalRequest<ApiEnvelope<WalletCheckoutHoldData>>({
    url: `/api/wallet/checkouts/${holdId}/confirm`,
    method: 'POST',
  });
}

export function releaseWalletCheckout(holdId: string) {
  return orvalRequest<ApiEnvelope<WalletCheckoutHoldData>>({
    url: `/api/wallet/checkouts/${holdId}/release`,
    method: 'POST',
  });
}

export function redirectToExternalUrl(url: string) {
  if (typeof window !== 'undefined') {
    window.location.assign(url);
  }
}
