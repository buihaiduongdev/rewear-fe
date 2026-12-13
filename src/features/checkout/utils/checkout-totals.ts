import type { CheckoutWithCoinsData } from '../api/checkout-payment.api';
import type { ShippingQuote } from './shipping-estimate-state';

export function getCheckoutTotals(
  data: CheckoutWithCoinsData | undefined,
  quote: ShippingQuote | undefined,
  quoteComplete: boolean,
  availableCoinBalance: number,
  availableWalletBalance: number,
  coinDiscountOverride: number | null,
) {
  const subtotal = data?.subtotal ?? 0;
  const maxCoinByPolicy = Math.floor(subtotal / 10);
  const maxApplicableCoins = Math.min(availableCoinBalance, maxCoinByPolicy);
  const coinDiscount = coinDiscountOverride ?? data?.coinDiscount ?? 0;
  const useCoins = coinDiscount > 0;

  const grossTotal = quoteComplete ? (quote?.grandTotal ?? subtotal) : subtotal;
  const payableTotal = Math.max(0, grossTotal - coinDiscount);
  const canCoverWithWallet =
    payableTotal > 0 && availableWalletBalance >= payableTotal;

  return {
    maxApplicableCoins,
    coinDiscount,
    useCoins,
    payableTotal,
    canCoverWithWallet,
  };
}

export function isCheckoutReservationActive(
  data: CheckoutWithCoinsData | undefined,
  now: number,
) {
  return (
    data?.status === 'HELD' &&
    !!data.expiresAt &&
    Date.parse(data.expiresAt) > now
  );
}

export function canStartCheckoutPayment(
  enabled: boolean,
  reservationActive: boolean,
  shippingComplete: boolean,
  payableTotal: number,
  paymentBusy: boolean,
) {
  return (
    enabled &&
    reservationActive &&
    shippingComplete &&
    Number.isSafeInteger(payableTotal) &&
    payableTotal > 0 &&
    !paymentBusy
  );
}

export function canSubmitCheckoutOrder({
  enabled,
  continuing,
  canStart,
  canSubmit,
  walletBalanceSufficient,
  changingCoins,
  cancelling,
}: {
  enabled: boolean;
  continuing: boolean;
  canStart: boolean;
  canSubmit: boolean;
  walletBalanceSufficient: boolean;
  changingCoins: boolean;
  cancelling: boolean;
}) {
  const ready = continuing ? enabled : canStart && walletBalanceSufficient;
  return ready && canSubmit && !changingCoins && !cancelling;
}
