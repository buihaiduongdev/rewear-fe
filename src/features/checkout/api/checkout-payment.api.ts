import {
  checkoutControllerChangeAddress,
  checkoutControllerSelectCoins,
} from '@/shared/api/generated/checkout/checkout';
import { coinControllerBalance } from '@/shared/api/generated/coins/coins';
import { walletControllerPay } from '@/shared/api/generated/wallet/wallet';
import type {
  CheckoutControllerFind200,
  PaymentControllerCreate200Data,
} from '@/shared/api/models';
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

export type WalletCheckoutPaymentData = {
  id: string;
  checkoutId: string;
  amount: number;
  paidAt: string;
};

export type CheckoutWithCoinsData = CheckoutControllerFind200['data'] & {
  coinDiscount?: number;
  deliveryAddressId?: string;
};

export function changeCheckoutAddress(checkoutId: string, addressId: string) {
  return checkoutControllerChangeAddress(checkoutId, {
    addressId,
  }) as unknown as Promise<ApiEnvelope<CheckoutWithCoinsData>>;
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
  return paymentControllerCreate(
    checkoutId,
    { requestId },
    { timeout: GATEWAY_REQUEST_TIMEOUT },
  ) as Promise<ApiEnvelope<PaymentAttemptView>>;
}

export function fetchCoinBalance() {
  return coinControllerBalance() as unknown as Promise<
    ApiEnvelope<CoinBalanceData>
  >;
}

export function selectCheckoutCoins(
  checkoutId: string,
  body: { requestId: string; amount: number },
) {
  return checkoutControllerSelectCoins(
    checkoutId,
    body,
  ) as unknown as Promise<ApiEnvelope<CheckoutWithCoinsData>>;
}

export function payWithWallet(
  checkoutId: string,
  body: { expectedTotal: number },
) {
  return walletControllerPay(
    checkoutId,
    body,
  ) as unknown as Promise<ApiEnvelope<WalletCheckoutPaymentData>>;
}

export function redirectToExternalUrl(url: string) {
  if (typeof window !== 'undefined') {
    window.location.assign(url);
  }
}
