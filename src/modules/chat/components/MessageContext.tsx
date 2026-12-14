'use client';

import Link from 'next/link';

import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { formatPrice } from '@/shared/utils/product';
import { ReceiptText, X } from 'lucide-react';

import type { useMessageWorkspace } from '../hooks/use-message-workspace';

type Workspace = ReturnType<typeof useMessageWorkspace>;

export function MessageContext({
  productContext,
  orderContext,
  onDismissProduct,
  onDismissOrder,
}: {
  productContext: Workspace['productContext'];
  orderContext: Workspace['orderContext'];
  onDismissProduct: () => void;
  onDismissOrder: () => void;
}) {
  if (!productContext && !orderContext) return null;

  return (
    <div className="border-rewear-border bg-rewear-soft mt-3 space-y-2 border p-3">
      {productContext && (
        <div className="flex items-center justify-between gap-3">
          <Link
            href={`/products/${productContext.id}`}
            className="flex min-w-0 items-center gap-2 text-xs hover:underline"
          >
            <span className="relative size-14 shrink-0 overflow-hidden">
              <ProductPhoto
                url={productContext.coverUrl ?? null}
                title={productContext.title}
                sizes="56px"
              />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-semibold">
                {productContext.title}
              </span>
              <span className="block font-mono tabular-nums">
                {formatPrice(productContext.price)}
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Dismiss product context"
            onClick={() => onDismissProduct()}
            className="text-rewear-muted hover:text-rewear-text p-1"
          >
            <X size={14} />
          </button>
        </div>
      )}
      {orderContext && (
        <div className="flex items-center justify-between gap-3">
          <Link
            href={`/orders/${orderContext.id}`}
            className="flex min-w-0 items-center gap-2 text-xs hover:underline"
          >
            <ReceiptText size={14} aria-hidden="true" />
            <span className="font-mono font-semibold">
              Order {orderContext.orderCode}
            </span>
            <span className="font-mono tabular-nums">
              {formatPrice(orderContext.total)}
            </span>
          </Link>
          <button
            type="button"
            aria-label="Dismiss order context"
            onClick={() => onDismissOrder()}
            className="text-rewear-muted hover:text-rewear-text p-1"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
