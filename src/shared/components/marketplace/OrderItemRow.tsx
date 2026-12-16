'use client';

import type { ReactNode } from 'react';

import Link from 'next/link';

import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { formatPrice, formatProductMeta } from '@/shared/utils/product';

export function OrderItemRow({
  productId,
  title,
  coverUrl,
  size,
  color,
  condition,
  price,
  linkToProduct = true,
  extra,
  actions,
}: {
  productId: string;
  title: string | null;
  coverUrl: string | null;
  size?: string | null;
  color?: string | null;
  condition?: string | null;
  price: number | null;
  linkToProduct?: boolean;
  extra?: ReactNode;
  actions?: ReactNode;
}) {
  const displayTitle = title ?? 'Unavailable item';
  const meta = formatProductMeta({ size, color, condition });
  const href = `/products/${encodeURIComponent(productId)}`;

  const photo = (
    <ProductPhoto
      title={title}
      url={coverUrl}
      sizes="(min-width: 768px) 148px, 80px"
    />
  );

  return (
    <article className="grid grid-cols-[80px_minmax(0,1fr)] gap-x-4 gap-y-2.5 md:grid-cols-[148px_minmax(0,1fr)] md:items-start md:gap-x-6 md:gap-y-3">
      {linkToProduct ? (
        <Link
          href={href}
          aria-label={`View ${displayTitle}`}
          className="bg-rewear-soft relative block aspect-[4/5] w-20 shrink-0 self-start md:w-[148px]"
        >
          {photo}
        </Link>
      ) : (
        <div className="bg-rewear-soft relative aspect-[4/5] w-20 shrink-0 self-start md:w-[148px]">
          {photo}
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 md:gap-2.5">
        <h3 className="text-base leading-6 md:text-[28px] md:leading-[34px] md:font-semibold md:tracking-[-0.02em]">
          {linkToProduct ? (
            <Link href={href} className="hover:underline">
              {displayTitle}
            </Link>
          ) : (
            displayTitle
          )}
        </h3>
        {meta && (
          <p className="text-rewear-muted text-sm font-normal md:text-base">
            {meta}
          </p>
        )}
        {price !== null && (
          <p className="text-base leading-6 font-semibold tabular-nums md:text-[28px] md:leading-[34px] md:tracking-[-0.02em]">
            {formatPrice(price)}
          </p>
        )}
        {extra}
      </div>

      {actions}
    </article>
  );
}
