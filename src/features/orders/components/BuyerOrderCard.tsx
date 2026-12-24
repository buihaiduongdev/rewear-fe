import Link from 'next/link';

import type { OrderControllerBuyerList200DataItem } from '@/shared/api/models';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { ShopAvatar } from '@/shared/components/marketplace/ShopAvatar';
import { Badge } from '@/shared/components/ui/badge';
import { getOrderStatusVariant } from '@/shared/utils/order-status';
import { formatPrice } from '@/shared/utils/product';

import {
  getBuyerOrderStatus,
  getItemCondition,
  getItemText,
} from '../utils/order-display';

export function BuyerOrderCard({
  order,
}: {
  order: OrderControllerBuyerList200DataItem;
}) {
  const item = order.items[0];
  const title = item ? getItemText(item, 'title') : undefined;
  const image = item ? getItemText(item, 'coverUrl') : undefined;
  const size = item ? getItemText(item, 'size') : undefined;
  const condition = item ? getItemCondition(item) : undefined;
  const price = item && typeof item.price === 'number' ? item.price : undefined;
  const status = getBuyerOrderStatus(order);
  return (
    <article>
      <Link
        href={`/orders/${encodeURIComponent(order.id)}`}
        aria-label={`Order ${order.orderCode} from ${order.shopName}`}
        className="border-rewear-border hover:border-rewear-text/40 hover:bg-rewear-soft/30 block space-y-5 rounded-lg border p-4 transition-colors sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <ShopAvatar
              name={order.shopName}
              logoUrl={
                (order as { shopLogoUrl?: string | null }).shopLogoUrl ?? null
              }
              size="sm"
            />
            <p className="truncate font-semibold">{order.shopName}</p>
          </div>
          <div className="flex flex-col items-end gap-1 text-sm">
            <Badge variant={getOrderStatusVariant(order.status)}>
              {status.label}
            </Badge>
            {status.awaitingReview && (
              <p className="text-rewear-muted text-xs">Awaiting admin review</p>
            )}
          </div>
        </div>
        {item && (
          <div className="flex items-start gap-4 sm:gap-6">
            <div className="bg-rewear-soft relative h-[120px] w-24 shrink-0 overflow-hidden">
              <ProductPhoto
                url={image ?? null}
                title={title ?? 'Order item'}
                sizes="96px"
              />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-semibold">{title ?? 'Item'}</h2>
              {(size || condition) && (
                <p className="text-rewear-muted text-sm">
                  {[size ? `Size ${size}` : null, condition]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
              {price !== undefined && (
                <p className="font-semibold">{formatPrice(price)}</p>
              )}
              {order.items.length > 1 && (
                <p className="text-rewear-muted text-sm">
                  + {order.items.length - 1} other{' '}
                  {order.items.length === 2 ? 'item' : 'items'}
                </p>
              )}
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
          <span className="text-rewear-muted break-all">
            Order {order.orderCode}
          </span>
          <span>
            Total · <strong>{formatPrice(order.total)}</strong>
          </span>
        </div>
      </Link>
    </article>
  );
}
