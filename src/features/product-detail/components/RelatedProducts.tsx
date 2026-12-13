import Link from 'next/link';

import type { ProductControllerFindAll200DataDataItem } from '@/shared/api/models';
import { ProductCard } from '@/shared/components/marketplace/ProductCard';

export function RelatedProducts({
  products,
  shopId,
}: {
  products: ProductControllerFindAll200DataDataItem[];
  shopId: string;
}) {
  if (products.length === 0) return null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-rewear-text text-[36px] leading-[44px] font-semibold tracking-[-0.02em] sm:text-[40px] sm:leading-[46px]">
          More to explore.
        </h2>
        {shopId && (
          <Link
            href={`/products?shopId=${encodeURIComponent(shopId)}`}
            className="text-rewear-text text-sm font-semibold hover:underline"
          >
            Browse all
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-x-6 md:gap-y-8">
        {products.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </div>
  );
}
