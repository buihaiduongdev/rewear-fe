import type { ReadonlyURLSearchParams } from 'next/navigation';

import {
  type ProductControllerFindAllParams,
  ProductControllerFindAllSortByItem,
} from '@/shared/api/models';

function parsePositiveInt(raw: string | null, fallback: number) {
  const num = Number(raw ?? fallback);
  return Number.isSafeInteger(num) && num > 0 ? num : fallback;
}

export function parseCatalogQuery(
  searchParams: ReadonlyURLSearchParams,
  defaultLimit: number,
) {
  const search = searchParams.get('search') ?? '';
  const categoryId = searchParams.get('categoryId') ?? '';
  const shopId = searchParams.get('shopId') ?? '';
  const provinceId = searchParams.get('provinceId') ?? '';
  const size = searchParams.get('size') ?? '';
  const condition = searchParams.get('condition') ?? '';
  const minPrice = searchParams.get('minPrice') ?? '';
  const maxPrice = searchParams.get('maxPrice') ?? '';
  const sortBy = searchParams.get('sortBy') ?? '';
  const page = parsePositiveInt(searchParams.get('page'), 1);
  const limit = parsePositiveInt(searchParams.get('limit'), defaultLimit);

  const validSortBy =
    sortBy && sortBy in ProductControllerFindAllSortByItem
      ? [sortBy as ProductControllerFindAllSortByItem]
      : undefined;

  const parsedProvinceId =
    /^\d+$/.test(provinceId) && Number(provinceId) > 0
      ? Number(provinceId)
      : undefined;

  const priceFilters = [
    minPrice && `$gte:${minPrice}`,
    maxPrice && `$lte:${maxPrice}`,
  ].filter(Boolean) as string[];

  const findAllParams: ProductControllerFindAllParams = {
    page,
    limit,
    ...(search && { search }),
    ...(categoryId && { 'filter.categoryId': [categoryId] }),
    ...(shopId && { 'filter.shopId': [shopId] }),
    ...(parsedProvinceId !== undefined && {
      'filter.shop.pickupLocation.provinceId': [`$eq:${parsedProvinceId}`],
    }),
    ...(size && { 'filter.size': [`$ilike:${size}`] }),
    ...(condition && { 'filter.condition': [condition] }),
    ...(priceFilters.length > 0 && { 'filter.price': priceFilters }),
    ...(validSortBy && { sortBy: validSortBy }),
  };

  return {
    search,
    categoryId,
    shopId,
    provinceId,
    size,
    condition,
    minPrice,
    maxPrice,
    sortBy,
    page,
    limit,
    findAllParams,
  };
}

export function formatPriceFilterLabel(minPrice?: string, maxPrice?: string) {
  if (minPrice && maxPrice) {
    return `${Number(minPrice).toLocaleString('vi-VN')}₫ – ${Number(maxPrice).toLocaleString('vi-VN')}₫`;
  }
  if (minPrice) return `From ${Number(minPrice).toLocaleString('vi-VN')}₫`;
  return `Up to ${Number(maxPrice).toLocaleString('vi-VN')}₫`;
}
