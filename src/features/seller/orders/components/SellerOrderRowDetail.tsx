'use client';

import type { OrderControllerShopList200DataItem } from '@/shared/api/models';
import { DeliveryProofCard } from '@/shared/components/marketplace/DeliveryProofCard';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { formatPrice } from '@/shared/utils/product';

import {
  getEscrowSummary,
  getSellerAddressLines,
  getSellerItemText,
} from '../utils/seller-order-display';
import { SellerOrderShipmentCard } from './SellerOrderShipmentCard';

const SHIPMENT_RELEVANT_STATUSES = new Set([
  'preparing',
  'shipping',
  'delivered',
  'completed',
  'dispute',
  'returns',
]);

export function SellerOrderRowDetail({
  shopId,
  order,
  nowMs,
  busy,
  labelUrl,
  onCreateShipment,
  onPrintLabel,
}: {
  shopId: string;
  order: OrderControllerShopList200DataItem;
  nowMs: number;
  busy: boolean;
  labelUrl?: string;
  onCreateShipment: () => void;
  onPrintLabel: () => void;
}) {
  const canQueryShipment = SHIPMENT_RELEVANT_STATUSES.has(order.status);
  const addressLines = getSellerAddressLines(order.address);
  const escrow = getEscrowSummary(order, nowMs);

  return (
    <div className="space-y-6 p-6 text-sm">
      {/* Order Amounts Summary */}
      <section aria-label="Order summary" className="bg-rewear-soft/50 space-y-2 p-4 text-xs">
        <div className="flex items-center justify-between gap-4">
          <span className="text-rewear-muted">Payment method</span>
          <span className="font-semibold">
            {order.paymentMethod === 'PAYOS'
              ? 'VietQR'
              : order.paymentMethod === 'WALLET'
                ? 'Wallet'
                : order.paymentMethod}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-rewear-muted">Items subtotal</span>
          <span className="tabular-nums">{formatPrice(order.subtotal)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-rewear-muted">Shipping fee</span>
          <span className="tabular-nums">{formatPrice(order.shippingFee)}</span>
        </div>
        <div className="border-rewear-border flex items-center justify-between gap-4 border-t pt-2 text-sm font-semibold">
          <span>Order total</span>
          <span className="tabular-nums">{formatPrice(order.total)}</span>
        </div>
      </section>

      {/* Order Items */}
      <section className="space-y-2.5">
        <h3 className="text-rewear-muted text-xs font-semibold">
          Items ({order.items.length})
        </h3>
        <ul className="divide-rewear-border border-rewear-border divide-y border bg-white">
          {order.items.map((item, idx) => {
            const title =
              getSellerItemText(item, 'title') ?? `Item #${idx + 1}`;
            const size = getSellerItemText(item, 'size');
            const price = typeof item.price === 'number' ? item.price : null;
            return (
              <li
                key={`${order.id}-item-${idx}`}
                className="flex items-center justify-between gap-3 px-3.5 py-3 text-xs"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="bg-rewear-soft relative size-12 shrink-0 overflow-hidden">
                    <ProductPhoto
                      url={getSellerItemText(item, 'coverUrl') ?? null}
                      title={title}
                      sizes="48px"
                    />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-semibold">{title}</p>
                    {size && <p className="text-rewear-muted">Size {size}</p>}
                  </div>
                </div>
                {price !== null && (
                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatPrice(price)}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Delivery Address */}
      {addressLines.length > 0 && (
        <section className="space-y-1.5">
          <h3 className="text-rewear-muted text-xs font-semibold">
            Deliver to
          </h3>
          <div className="border-rewear-border space-y-0.5 border bg-white px-4 py-3 text-xs">
            {addressLines.map((line, index) => (
              <p
                key={index}
                className={
                  index === 0 ? 'text-sm font-semibold' : 'text-rewear-muted'
                }
              >
                {line}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* GHN Shipment */}
      {canQueryShipment && (
        <SellerOrderShipmentCard
          shopId={shopId}
          order={order}
          busy={busy}
          labelUrl={labelUrl}
          onCreateShipment={onCreateShipment}
          onPrintLabel={onPrintLabel}
        />
      )}

      {/* Delivery Proof */}
      <DeliveryProofCard evidence={order.deliveryEvidence} />

      {/* Escrow & Settlement */}
      {escrow && (
        <section className="border-rewear-border space-y-1.5 border bg-white p-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold">Escrow &amp; settlement</span>
            <span className="text-rewear-text font-semibold">
              {escrow.badge}
            </span>
          </div>
          <p className="text-rewear-muted leading-5">{escrow.detail}</p>
        </section>
      )}

      {/* Cancellation Note */}
      {order.cancellationNote && (
        <section className="border-rewear-border space-y-1 border bg-white p-4 text-xs">
          <p className="font-semibold">Cancellation note</p>
          <p className="text-rewear-muted leading-5">
            {order.cancellationNote}
          </p>
        </section>
      )}
    </div>
  );
}
