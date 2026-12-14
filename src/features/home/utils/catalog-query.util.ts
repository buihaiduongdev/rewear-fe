import { createSerializer, parseAsInteger, parseAsString } from 'nuqs';

import { parseAsPage } from '@/shared/utils/search-params.util';

import {
  type ProductControllerFindAllParams,
  ProductControllerFindAllSortByItem,
} from '@/shared/api/models';

export function createCatalogParsers(defaultLimit: number) {
  return {
    search: parseAsString.withDefault(''),
    categoryId: parseAsString.withDefault(''),
    shopId: parseAsString.withDefault(''),
    provinceId: parseAsString.withDefault(''),
    size: parseAsString.withDefault(''),
    condition: parseAsString.withDefault(''),
    minPrice: parseAsString.withDefault(''),
    maxPrice: parseAsString.withDefault(''),
    sortBy: parseAsString.withDefault(''),
    page: parseAsPage,
    limit: parseAsInteger.withDefault(defaultLimit),
  };
}

export type CatalogQueryValues = {
  search: string;
  categoryId: string;
  shopId: string;
  provinceId: string;
  size: string;
  condition: string;
  minPrice: string;
  maxPrice: string;
  sortBy: string;
  page: number;
  limit: number;
};

export function serializeCatalogPath(
  values: Partial<CatalogQueryValues>,
  defaultLimit: number,
) {
  const serialize = createSerializer(createCatalogParsers(defaultLimit));
  const qs = serialize(values);
  return qs ? `/products${qs}` : '/products';
}

export function buildCatalogFindAllParams(
  values: CatalogQueryValues,
  defaultLimit: number,
): ProductControllerFindAllParams {
  const page = values.page > 0 ? values.page : 1;
  const limit = values.limit > 0 ? values.limit : defaultLimit;

  const validSortBy =
    values.sortBy && values.sortBy in ProductControllerFindAllSortByItem
      ? [values.sortBy as ProductControllerFindAllSortByItem]
      : undefined;

  const parsedProvinceId =
    /^\d+$/.test(values.provinceId) && Number(values.provinceId) > 0
      ? Number(values.provinceId)
      : undefined;

  const priceFilters = [
    values.minPrice && `$gte:${values.minPrice}`,
    values.maxPrice && `$lte:${values.maxPrice}`,
  ].filter(Boolean) as string[];

  return {
    page,
    limit,
    ...(values.search && { search: values.search }),
    ...(values.categoryId && { 'filter.categoryId': [values.categoryId] }),
    ...(values.shopId && { 'filter.shopId': [values.shopId] }),
    ...(parsedProvinceId !== undefined && {
      'filter.shop.pickupLocation.provinceId': [`$eq:${parsedProvinceId}`],
    }),
    ...(values.size && { 'filter.size': [`$ilike:${values.size}`] }),
    ...(values.condition && { 'filter.condition': [values.condition] }),
    ...(priceFilters.length > 0 && { 'filter.price': priceFilters }),
    ...(validSortBy && { sortBy: validSortBy }),
  };
}

export function parseOptionalPositiveInt(
  value: string | undefined,
): number | null {
  if (!value) return null;
  const num = Number(value);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

export function formatPriceFilterLabel(minPrice?: string, maxPrice?: string) {
  if (minPrice && maxPrice) {
    return `${Number(minPrice).toLocaleString('vi-VN')}₫ – ${Number(maxPrice).toLocaleString('vi-VN')}₫`;
  }
  if (minPrice) return `From ${Number(minPrice).toLocaleString('vi-VN')}₫`;
  return `Up to ${Number(maxPrice).toLocaleString('vi-VN')}₫`;
}
