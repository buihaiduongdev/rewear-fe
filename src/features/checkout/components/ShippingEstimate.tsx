'use client';

import { useEffect, useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type {
  CheckoutControllerFind200,
  CheckoutControllerQuote200Data,
} from '@/shared/api/models';
import { useCheckoutControllerQuote } from '@/shared/api/query-generated/checkout/checkout';
import { formatPrice } from '@/shared/utils/product';

import type { PaymentMethodId } from '../types';
import { getShippingEstimateState } from '../utils/shipping-estimate-state';
import { DeliveryMethodModal } from './DeliveryMethodModal';
import { getPaymentMethodLabel } from './PaymentMethodModal';

type Checkout = CheckoutControllerFind200['data'];

export { getShippingEstimateState as useShippingEstimateState } from '../utils/shipping-estimate-state';

type State = ReturnType<typeof getShippingEstimateState>;

const reasons: Record<string, string> = {
  PACKAGE_REQUIRED: 'Seller needs to declare packaging for every item.',
  PARCEL_LIMIT_EXCEEDED:
    'The combined parcel exceeds the supported size or weight.',
  PICKUP_REQUIRED:
    'This shop needs to set up its GHN pickup before you can place this order.',
  DECLARED_VALUE_LIMIT:
    'The parcel value exceeds this shipping service’s supported limit.',
  ADDRESS_MAPPING_UNAVAILABLE:
    'This address could not be matched to the carrier directory.',
  CARRIER_NOT_CONFIGURED: 'Shipping estimates are not configured yet.',
  CARRIER_REJECTED: 'GHN could not confirm shipping for this order.',
  CARRIER_UNAVAILABLE: 'GHN is temporarily unavailable.',
};

const vietnamTimeZone = 'Asia/Ho_Chi_Minh';
const deliveryDay = new Intl.DateTimeFormat('en-GB', {
  timeZone: vietnamTimeZone,
  day: 'numeric',
  month: 'short',
});
const deliveryCalendarDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: vietnamTimeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function formatEstimatedDelivery(estimatedDeliveryAt?: string | null) {
  if (!estimatedDeliveryAt) return null;
  const date = new Date(estimatedDeliveryAt);
  if (!Number.isFinite(date.getTime())) return null;
  if (
    date.getTime() < Date.now() &&
    deliveryCalendarDate.format(date) !==
      deliveryCalendarDate.format(new Date())
  )
    return null;
  return deliveryDay.format(date);
}

export function ShippingEstimateForOrder({
  quote,
  state,
  orderId,
  shopName,
}: {
  quote: CheckoutControllerQuote200Data | undefined;
  state: State;
  orderId: string;
  shopName?: string;
}) {
  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);
  const order = quote?.orders.find((row) => row.orderId === orderId);
  const quoted =
    state.fresh && order?.status === 'QUOTED' && order.fee !== null;
  const estimatedDate = quoted
    ? formatEstimatedDelivery(order.estimatedDeliveryAt)
    : null;

  return (
    <div className="bg-rewear-soft/40 border-rewear-text/70 mt-3 space-y-1.5 border p-4 transition-colors">
      <div className="flex items-center justify-between text-base">
        <span className="font-semibold">Delivery method</span>
        <span className="font-mono text-sm font-semibold">
          {quoted ? (
            formatPrice(order.fee)
          ) : order?.status === 'UNAVAILABLE' ? (
            <span className="font-sans text-xs text-amber-600">
              Unavailable
            </span>
          ) : (
            <span className="text-rewear-muted animate-pulse font-sans text-xs">
              Calculating…
            </span>
          )}
        </span>
      </div>
      <p className="text-rewear-muted text-sm">
        {estimatedDate
          ? `GHN Standard · Estimated ${estimatedDate}`
          : 'GHN Standard'}
      </p>
      <div className="pt-1">
        <button
          type="button"
          onClick={() => setDeliveryModalOpen(true)}
          className="cursor-pointer text-sm font-semibold hover:underline"
        >
          Change &rarr;
        </button>
      </div>
      {!state.invalid && order?.reason && (
        <p className="pt-1 text-xs text-amber-600">
          {reasons[order.reason] ?? 'Shipping estimate is unavailable.'}
        </p>
      )}

      <DeliveryMethodModal
        open={deliveryModalOpen}
        onOpenChange={setDeliveryModalOpen}
        shopName={shopName ?? 'Order'}
        fee={quoted ? order.fee : null}
        estimatedDateText={estimatedDate}
      />
    </div>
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
  quote: CheckoutControllerQuote200Data | undefined;
  onQuote: (quote: CheckoutControllerQuote200Data) => void;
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

  // Automatically calculate GHN shipping fee on entering checkout
  useEffect(() => {
    if (
      checkout.status === 'HELD' &&
      !addressPending &&
      !quote &&
      !refresh.isPending &&
      !refresh.isSuccess &&
      !refresh.isError
    ) {
      refresh.mutate({ id: checkout.id, data: {} });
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
  const finalTotal =
    payableTotal !== undefined
      ? payableTotal
      : Math.max(0, grossTotal - coinDiscount);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-base">
        <span className="text-rewear-muted">
          Shipping · {sellerCount} {sellerCount === 1 ? 'seller' : 'sellers'}
        </span>
        <span className="font-mono text-sm font-semibold">
          {refresh.isPending ? (
            <span className="text-rewear-muted animate-pulse font-sans">
              Calculating…
            </span>
          ) : hasQuotedFee ? (
            formatPrice(quote!.totalShippingFee)
          ) : quote?.status === 'UNAVAILABLE' ? (
            <span className="font-sans text-xs text-amber-600">
              Unavailable
            </span>
          ) : (
            <span className="text-rewear-muted animate-pulse font-sans">
              Calculating…
            </span>
          )}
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

      {checkout.status === 'HELD' &&
        (refresh.isError || carrierQuoteFailed) && (
          <div className="flex items-center justify-between text-xs text-red-600">
            {refresh.isError && (
              <span>{getApiErrorMessage(refresh.error)}</span>
            )}
            <button
              type="button"
              disabled={refresh.isPending}
              className="cursor-pointer font-semibold underline disabled:opacity-50"
              onClick={() => refresh.mutate({ id: checkout.id, data: {} })}
            >
              Retry shipping estimate
            </button>
          </div>
        )}
    </div>
  );
}
