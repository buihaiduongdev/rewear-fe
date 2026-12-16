'use client';

import { useEffect, useState } from 'react';

import { Banknote, QrCode } from 'lucide-react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type { CheckoutControllerFind200 } from '@/shared/api/models';
import { useCheckoutControllerQuote } from '@/shared/api/query-generated/checkout/checkout';
import { formatPrice } from '@/shared/utils/product';
import { cn } from 'cn';

import type { PaymentMethodId } from '../types';
import {
  getShippingEstimateState,
  type ShippingQuote,
} from '../utils/shipping-estimate-state';

const PAYMENT_METHODS: { id: PaymentMethodId; name: string }[] = [
  { id: 'PAYOS', name: 'VietQR' },
  { id: 'COD', name: 'Cash on Delivery (COD)' },
];

export function getPaymentMethodLabel(method: PaymentMethodId): string {
  return (
    PAYMENT_METHODS.find((item) => item.id === method)?.name ?? 'VietQR'
  );
}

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
  onSelectPaymentMethod,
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
  onSelectPaymentMethod?: (method: PaymentMethodId) => void;
  coinDiscount?: number;
  useWallet?: boolean;
  payableTotal?: number;
  addressPending?: boolean;
}) {
  const [paymentExpanded, setPaymentExpanded] = useState(false);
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
        <span className="text-sm font-semibold tabular-nums">
          {resolveShippingText(refresh.isPending, hasQuotedFee, quote)}
        </span>
      </div>

      {coinDiscount > 0 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-rewear-muted">Reward coins applied</span>
          <span className="font-semibold text-emerald-700 tabular-nums">
            -{formatPrice(coinDiscount)}
          </span>
        </div>
      )}

      {useWallet && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-rewear-muted">Paid from RE.WEAR Wallet</span>
          <span className="font-semibold text-emerald-700 tabular-nums">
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

      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">Payment method</p>
          {!useWallet && onSelectPaymentMethod && (
            <button
              type="button"
              aria-expanded={paymentExpanded}
              onClick={() => setPaymentExpanded((prev) => !prev)}
              className="text-rewear-text cursor-pointer text-xs font-semibold hover:underline"
            >
              {paymentExpanded ? 'Close' : 'Change'}
            </button>
          )}
        </div>
        {!paymentExpanded || useWallet ? (
          <p className="text-rewear-muted text-sm">
            {useWallet
              ? 'RE.WEAR Refund Wallet (100%)'
              : getPaymentMethodLabel(selectedPaymentMethod)}
          </p>
        ) : (
          <div
            className="bg-rewear-surface divide-rewear-border/60 divide-y overflow-hidden rounded-lg"
            role="radiogroup"
            aria-label="Payment method"
          >
            {PAYMENT_METHODS.map((method) => {
              const isSelected = method.id === selectedPaymentMethod;
              const Icon = method.id === 'PAYOS' ? QrCode : Banknote;
              return (
                <button
                  key={method.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    onSelectPaymentMethod?.(method.id);
                    setPaymentExpanded(false);
                  }}
                  className={cn(
                    'flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors',
                    isSelected
                      ? 'bg-rewear-surface font-semibold'
                      : 'hover:bg-rewear-soft/40',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        'flex size-4 shrink-0 items-center justify-center rounded-full border',
                        isSelected
                          ? 'border-rewear-text bg-rewear-text'
                          : 'border-rewear-muted bg-transparent',
                      )}
                      aria-hidden="true"
                    >
                      {isSelected && (
                        <span className="bg-rewear-accent size-1.5 rounded-full" />
                      )}
                    </span>
                    <span className="text-rewear-text text-sm">
                      {method.name}
                    </span>
                  </div>
                  <Icon
                    size={16}
                    strokeWidth={1.75}
                    className="text-rewear-muted shrink-0"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {state.invalid && (
        <p role="status" className="text-xs text-amber-600">
          Shipping details changed or this reservation is no longer active.
        </p>
      )}

      {showQuoteError && (
        <div className="flex items-center justify-between text-xs text-red-600">
          {refresh.isError && <span>{getApiErrorMessage(refresh.error)}</span>}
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
