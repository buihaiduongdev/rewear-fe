'use client';

import { ChevronDown, MapPin } from 'lucide-react';

import Link from 'next/link';

import type { CheckoutControllerFind200 } from '@/shared/api/models';
import { OrderItemRow } from '@/shared/components/marketplace/OrderItemRow';

import type {
  getShippingEstimateState,
  ShippingQuote,
} from '../utils/shipping-estimate-state';
import { ShippingEstimateForOrder } from './ShippingEstimate';

type CheckoutData = CheckoutControllerFind200['data'];
type ShippingState = ReturnType<typeof getShippingEstimateState>;

export function CheckoutOrdersColumn({
  data,
  quote,
  shippingState,
  canChangeAddress,
  onOpenAddressModal,
}: {
  data: CheckoutData;
  quote: ShippingQuote | undefined;
  shippingState: ShippingState;
  canChangeAddress: boolean;
  onOpenAddressModal: () => void;
}) {
  return (
    <div className="space-y-8 md:space-y-10">
      <details className="group border-rewear-border bg-rewear-soft/40 rounded-lg border">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-3 [&::-webkit-details-marker]:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <MapPin
              size={16}
              strokeWidth={1.75}
              className="text-rewear-muted shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <span className="text-rewear-text text-sm font-semibold">
                Delivery address
              </span>
              <p className="text-rewear-muted truncate text-xs group-open:hidden">
                {data.address.recipientName} · {data.address.addressLine1},{' '}
                {data.address.provinceName}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              disabled={!canChangeAddress}
              onClick={(e) => {
                e.preventDefault();
                onOpenAddressModal();
              }}
              className="text-rewear-text cursor-pointer text-xs font-semibold hover:underline disabled:opacity-50"
            >
              Change
            </button>
            <ChevronDown
              size={16}
              className="text-rewear-muted transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </div>
        </summary>
        <div className="border-rewear-border/70 space-y-1 border-t px-4 py-3 text-sm">
          <p className="font-medium">
            {data.address.recipientName} · {data.address.phone}
          </p>
          <p className="text-rewear-muted">
            {data.address.addressLine1}, {data.address.wardName},{' '}
            {data.address.provinceName}
          </p>
        </div>
      </details>

      {data.orders.map((order) => (
        <section key={order.id} className="space-y-4 md:space-y-[18px]">
          <h2 className="text-lg leading-6 font-semibold md:text-[28px] md:leading-[34px] md:tracking-[-0.02em]">
            <Link
              href={`/shops/${encodeURIComponent(order.shopId)}`}
              className="hover:underline"
            >
              {order.shopName}
            </Link>
          </h2>
          <div className="space-y-6">
            {order.items.map((item) => (
              <OrderItemRow
                key={item.productId}
                productId={item.productId}
                title={item.title}
                coverUrl={item.coverUrl}
                size={item.size}
                color={(item as { color?: string | null }).color}
                condition={item.condition}
                price={item.price}
              />
            ))}
          </div>

          <ShippingEstimateForOrder
            quote={quote}
            state={shippingState}
            orderId={order.id}
            shopName={order.shopName}
          />
        </section>
      ))}
    </div>
  );
}
