import Link from 'next/link';

import type { OrderControllerBuyerDetail200Data } from '@/shared/api/models';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { formatPrice } from '@/shared/utils/product';

import { getItemCondition, getItemText } from '../utils/order-display';

export function BuyerOrderItems({
  order,
}: {
  order: OrderControllerBuyerDetail200Data;
}) {
  return (
    <section className="space-y-7" aria-label="Items">
      {order.items.map((item, index) => {
        const title = getItemText(item, 'title') ?? 'Item';
        const productId = getItemText(item, 'productId');
        const size = getItemText(item, 'size');
        const condition = getItemCondition(item);
        const image = getItemText(item, 'coverUrl');
        const href = productId ? `/products/${productId}` : null;
        return (
          <article
            key={`${productId ?? title}-${index}`}
            className="flex gap-4 sm:gap-6"
          >
            {href ? (
              <Link
                href={href}
                className="bg-rewear-soft relative block h-[150px] w-[120px] shrink-0 overflow-hidden sm:h-[185px] sm:w-[148px]"
              >
                <ProductPhoto url={image ?? null} title={title} sizes="148px" />
              </Link>
            ) : (
              <div className="bg-rewear-soft relative h-[150px] w-[120px] shrink-0 overflow-hidden sm:h-[185px] sm:w-[148px]">
                <ProductPhoto url={image ?? null} title={title} sizes="148px" />
              </div>
            )}
            <div className="min-w-0 space-y-4">
              <h2 className="text-xl font-semibold sm:text-[28px] sm:leading-[34px]">
                {href ? (
                  <Link
                    href={href}
                    className="underline-offset-4 hover:underline"
                  >
                    {title}
                  </Link>
                ) : (
                  title
                )}
              </h2>
              <p className="text-rewear-muted text-sm">
                {[order.shopName, size ? `Size ${size}` : null, condition]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              {typeof item.price === 'number' && (
                <p className="text-xl font-semibold sm:text-[28px] sm:leading-[34px]">
                  {formatPrice(item.price)}
                </p>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
