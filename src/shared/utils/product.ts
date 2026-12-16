import type { ProductControllerFindAll200DataDataItem } from '@/shared/api/models';

export type Product = ProductControllerFindAll200DataDataItem;

export const PRODUCT_CONDITION_LABELS: Record<
  NonNullable<Product['condition']>,
  string
> = {
  PRISTINE: 'Like new',
  EXCELLENT: 'Very good',
  GOOD: 'Good',
  FAIR: 'Fair',
};

export const formatCondition = (condition: Product['condition']) =>
  condition ? PRODUCT_CONDITION_LABELS[condition] : null;

export function formatProductMeta(item: {
  size?: string | null;
  color?: string | null;
  condition?: string | null;
}): string {
  const conditionLabel =
    item.condition && item.condition in PRODUCT_CONDITION_LABELS
      ? PRODUCT_CONDITION_LABELS[
          item.condition as NonNullable<Product['condition']>
        ]
      : item.condition;
  return [item.size, item.color, conditionLabel].filter(Boolean).join(' · ');
}

export const formatPrice = (price: number | null) =>
  price === null
    ? 'Price unavailable'
    : new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
      }).format(price);
