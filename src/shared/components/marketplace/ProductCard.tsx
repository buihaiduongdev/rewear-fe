'use client';

import Link from 'next/link';

import { ProductCardAddToCartButton } from '@/shared/components/marketplace/ProductCardAddToCartButton';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { ShopAvatar } from '@/shared/components/marketplace/ShopAvatar';
import { useProductCardCart } from '@/shared/hooks/use-product-card-cart';
import {
  formatCondition,
  formatPrice,
  type Product,
} from '@/shared/utils/product';

export function ProductCard({
  product,
  onSelectShop,
}: {
  product: Product;
  onSelectShop?: (shopId: string) => void;
}) {
  const { canAddToCart, isInCart, isPending, handleAddToCart } =
    useProductCardCart(product);

  const logoUrl =
    (product.shop as { logoUrl?: string | null } | undefined)?.logoUrl ?? null;

  const itemMeta = [product.size, formatCondition(product.condition)]
    .filter(Boolean)
    .join(' · ');

  const shopAndMeta = (
    <div className="text-rewear-muted space-y-0.5 text-sm leading-5 font-semibold">
      {product.shop?.name &&
        (onSelectShop ? (
          <button
            type="button"
            onClick={() => onSelectShop(product.shop.id)}
            className="hover:text-rewear-text flex max-w-full cursor-pointer items-center gap-1.5 hover:underline"
            title={`Filter by @${product.shop.name}`}
          >
            <ShopAvatar
              name={product.shop.name}
              logoUrl={logoUrl}
              size="xs"
              variant="light"
              className="border-rewear-border border"
            />
            <span className="truncate">@{product.shop.name}</span>
          </button>
        ) : (
          <Link
            href={`/products?shopId=${encodeURIComponent(product.shop.id)}`}
            className="hover:text-rewear-text flex max-w-full items-center gap-1.5 hover:underline"
            title={`View @${product.shop.name}`}
          >
            <ShopAvatar
              name={product.shop.name}
              logoUrl={logoUrl}
              size="xs"
              variant="light"
              className="border-rewear-border border"
            />
            <span className="truncate">@{product.shop.name}</span>
          </Link>
        ))}
      {itemMeta && <p className="truncate">{itemMeta}</p>}
    </div>
  );

  return (
    <article className="min-w-0">
      <div className="group bg-rewear-soft relative aspect-[278/348] w-full overflow-hidden">
        <Link
          href={`/products/${product.id}`}
          aria-label={`View ${product.title ?? 'Untitled piece'}`}
          className="block h-full w-full outline-offset-4"
        >
          <ProductPhoto url={product.coverUrl} title={product.title} />
        </Link>
        {canAddToCart && (
          <ProductCardAddToCartButton
            isInCart={isInCart}
            isPending={isPending}
            onClick={handleAddToCart}
          />
        )}
      </div>
      <div className="mt-3 flex w-full min-w-0 flex-col gap-3 md:mt-3.5 md:flex-row">
        <div className="min-w-0 flex-1 space-y-1.5">
          <h3 className="line-clamp-2 min-h-12 text-base leading-6">
            <Link href={`/products/${product.id}`} className="hover:underline">
              {product.title ?? 'Untitled piece'}
            </Link>
          </h3>
          <div className="hidden md:block">{shopAndMeta}</div>
        </div>
        <p className="shrink-0 text-base leading-6 md:text-sm md:leading-5 md:font-semibold">
          {formatPrice(product.price)}
        </p>
        <div className="md:hidden">{shopAndMeta}</div>
      </div>
    </article>
  );
}
