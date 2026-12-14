'use client';

import type { OrderControllerShopList200DataItem } from '@/shared/api/models';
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
    <div className="bg-rewear-soft/60 border-rewear-border space-y-5 border-t px-5 py-5 text-sm">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Order Items & Delivery Address */}
        <div className="space-y-4">
          <div>
            <p className="text-rewear-muted text-xs font-semibold uppercase">
              Items ({order.items.length})
            </p>
            <ul className="mt-2 space-y-2">
              {order.items.map((item, idx) => {
                const title =
                  getSellerItemText(item, 'title') ?? `Item #${idx + 1}`;
                const size = getSellerItemText(item, 'size');
                const price =
                  typeof item.price === 'number' ? item.price : null;
                return (
                  <li
                    key={`${order.id}-item-${idx}`}
                    className="border-rewear-border bg-rewear-surface flex items-center justify-between gap-3 border px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden">
                        <ProductPhoto
                          url={getSellerItemText(item, 'coverUrl') ?? null}
                          title={title}
                          sizes="48px"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{title}</p>
                        {size && (
                          <p className="text-rewear-muted">Size {size}</p>
                        )}
                      </div>
                    </div>
                    {price !== null && (
                      <span className="shrink-0 font-mono font-semibold">
                        {formatPrice(price)}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {addressLines.length > 0 && (
            <div>
              <p className="text-rewear-muted text-xs font-semibold uppercase">
                Deliver to
              </p>
              <div className="mt-1 space-y-0.5 text-xs">
                {addressLines.map((line, index) => (
                  <p
                    key={index}
                    className={
                      index === 0 ? 'font-semibold' : 'text-rewear-muted'
                    }
                  >
                    {line}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* GHN Shipment & 72h Escrow Info */}
        <div className="space-y-4">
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

          {escrow && (
            <div className="border-rewear-border bg-rewear-surface space-y-1.5 border p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold uppercase">
                  Escrow &amp; settlement
                </span>
                <span className="font-mono text-[11px] font-semibold">
                  {escrow.badge}
                </span>
              </div>
              <p className="text-rewear-muted leading-5">{escrow.detail}</p>
            </div>
          )}

          {order.cancellationNote && (
            <div className="border-rewear-border bg-rewear-surface space-y-1 border p-4 text-xs">
              <p className="font-semibold">Cancellation note</p>
              <p className="text-rewear-muted">{order.cancellationNote}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
