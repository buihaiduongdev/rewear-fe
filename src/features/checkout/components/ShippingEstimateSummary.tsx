'use client';

import { useEffect } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type { CheckoutControllerFind200 } from '@/shared/api/models';
import { useCheckoutControllerQuote } from '@/shared/api/query-generated/checkout/checkout';
import { formatPrice } from '@/shared/utils/product';

import type { PaymentMethodId } from '../types';
import {
  getShippingEstimateState,
  type ShippingQuote,
} from '../utils/shipping-estimate-state';
import { getPaymentMethodLabel } from './PaymentMethodModal';

type Checkout = CheckoutControllerFind200['data'];
type State = ReturnType<typeof getShippingEstimateState>;

function resolveFinalTotal(
  payableTotal: number | undefined,
  grossTotal: number,
  coinDiscount: number,
): number {
  return payableTotal !== undefined
    ? payableTotal
    : Math.max(0, grossTotal - coinDiscount);
}

function resolveShippingText(
  isPending: boolean,
  hasQuotedFee: boolean,
  quote: ShippingQuote | undefined,
) {
  if (isPending) {
    return (
      <span className="text-rewear-muted animate-pulse font-sans">
        Calculating…
      </span>
    );
  }
  if (hasQuotedFee) return formatPrice(quote!.totalShippingFee);
  if (quote?.status === 'UNAVAILABLE') {
    return (
      <span className="font-sans text-xs text-amber-600">Unavailable</span>
    );
  }
  return (
    <span className="text-rewear-muted animate-pulse font-sans">
      Calculating…
    </span>
  );
}

export function ShippingEstimateSummary({
  checkout,
  quote,
  state,
  onQuote,
  selectedPaymentMethod = 'PAYOS',
  onChangePaymentMethod,
  coinDiscount = 0,
  useWallet = false,
  payableTotal,
  addressPending = false,
}: {
  checkout: Checkout;
  state: State;
  quote: ShippingQuote | undefined;
  onQuote: (quote: ShippingQuote) => void;
  selectedPaymentMethod?: PaymentMethodId;
  onChangePaymentMethod?: () => void;
  coinDiscount?: number;
  useWallet?: boolean;
  payableTotal?: number;
  addressPending?: boolean;
}) {
  const refresh = useCheckoutControllerQuote({
    mutation: {
      meta: { skipSuccessToast: true, skipErrorToast: true },
      onSuccess: (response) => onQuote(response.data),
    },
  });

  useEffect(() => {
    const shouldQuote =
      checkout.status === 'HELD' &&
      !addressPending &&
      !quote &&
      !refresh.isPending &&
      !refresh.isSuccess &&
      !refresh.isError;
    if (shouldQuote) {
      refresh.mutate({ id: checkout.id });
    }
  }, [checkout.id, checkout.status, addressPending, quote, refresh]);

  const sellerCount = checkout.orders.length;
  const carrierQuoteFailed = quote?.orders.some(
    ({ reason }) =>
      reason === 'CARRIER_REJECTED' || reason === 'CARRIER_UNAVAILABLE',
  );
  const hasQuotedFee = state.complete && quote?.totalShippingFee !== null;
  const grossTotal =
    hasQuotedFee && quote?.grandTotal !== null
      ? quote!.grandTotal
      : checkout.subtotal;
  const finalTotal = resolveFinalTotal(payableTotal, grossTotal, coinDiscount);
  const showQuoteError =
    checkout.status === 'HELD' && (refresh.isError || carrierQuoteFailed);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-base">
        <span className="text-rewear-muted">
          Shipping · {sellerCount} {sellerCount === 1 ? 'seller' : 'sellers'}
        </span>
        <span className="font-mono text-sm font-semibold">
          {resolveShippingText(refresh.isPending, hasQuotedFee, quote)}
        </span>
      </div>

      {coinDiscount > 0 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-rewear-muted">Reward coins applied</span>
          <span className="font-mono font-semibold text-emerald-700">
            -{formatPrice(coinDiscount)}
          </span>
        </div>
      )}

      {useWallet && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-rewear-muted">Paid from RE.WEAR Wallet</span>
          <span className="font-mono font-semibold text-emerald-700">
            -{formatPrice(finalTotal)}
          </span>
        </div>
      )}

      <div className="border-rewear-border flex items-center justify-between border-t pt-4">
        <span className="text-base font-normal">
          {useWallet ? 'Amount due now' : 'Total'}
        </span>
        <span
          aria-label="Estimated checkout total"
          className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] tabular-nums"
        >
          {useWallet ? formatPrice(0) : formatPrice(finalTotal)}
        </span>
      </div>

      <div className="space-y-1 pt-1">
        <p className="text-sm font-semibold">Payment method &rsaquo;</p>
        <p className="text-rewear-muted text-sm md:text-base">
          {useWallet
            ? 'RE.WEAR Refund Wallet (100%)'
            : getPaymentMethodLabel(selectedPaymentMethod)}
          {!useWallet && onChangePaymentMethod && (
            <>
              {' · '}
              <button
                type="button"
                onClick={onChangePaymentMethod}
                className="text-rewear-text cursor-pointer font-semibold hover:underline"
              >
                Change
              </button>
            </>
          )}
        </p>
      </div>

      {state.invalid && (
        <p role="status" className="text-xs text-amber-600">
          Shipping details changed or this reservation is no longer active.
        </p>
      )}

      {showQuoteError && (
        <div className="flex items-center justify-between text-xs text-red-600">
          {refresh.isError && (
            <span>{getApiErrorMessage(refresh.error)}</span>
          )}
          <button
            type="button"
            disabled={refresh.isPending}
            className="cursor-pointer font-semibold underline disabled:opacity-50"
            onClick={() => refresh.mutate({ id: checkout.id })}
          >
            Retry shipping estimate
          </button>
        </div>
      )}
    </div>
  );
}
