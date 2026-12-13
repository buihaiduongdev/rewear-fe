import type { Product } from '@/shared/utils/product';

import { ProductCard } from './ProductCard';
import { SectionState } from './SectionState';

type ProductGridSectionProps = {
  items: Product[];
  isPending: boolean;
  isFetching: boolean;
  isError: boolean;
  hasFilters: boolean;
  onRetry: () => void;
  onSelectShop: (shopId: string) => void;
};

export function ProductGridSection({
  items,
  isPending,
  isFetching,
  isError,
  hasFilters,
  onRetry,
  onSelectShop,
}: ProductGridSectionProps) {
  return (
    <div aria-busy={isFetching}>
      {isError || isPending || items.length === 0 ? (
        <SectionState
          isPending={isPending}
          isError={isError}
          onRetry={onRetry}
          emptyTitle={
            hasFilters ? 'No pieces found' : 'Good pieces are on their way'
          }
          emptyDescription={
            hasFilters
              ? 'Try another search or clear your filters.'
              : 'Check back soon for clothing from independent sellers.'
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-x-6 md:gap-y-8">
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelectShop={onSelectShop}
            />
          ))}
        </div>
      )}
    </div>
  );
}
