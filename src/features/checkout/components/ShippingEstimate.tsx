'use client';

import { useState } from 'react';

import { formatPrice } from '@/shared/utils/product';

import {
  getShippingEstimateState,
  type ShippingQuote,
} from '../utils/shipping-estimate-state';
import { DeliveryMethodModal } from './DeliveryMethodModal';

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
  quote: ShippingQuote | undefined;
  state: State;
  orderId: string;
  shopName?: string;
}) {
  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);
  const order = quote?.orders.find((row) => row.orderId === orderId);
  const quoted =
    state.fresh &&
    order?.status === 'AVAILABLE' &&
    order.fee !== null;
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
