'use client';

import {
  type ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation';

import {
  type ProductControllerFindAllParams,
  ProductControllerFindAllSortByItem,
} from '@/shared/api/models';
import { useCategoryControllerFindAll } from '@/shared/api/query-generated/categories/categories';
import { useProductControllerFindAll } from '@/shared/api/query-generated/products/products';
import { useShopControllerFindAll } from '@/shared/api/query-generated/shops/shops';
import { keepPreviousData } from '@tanstack/react-query';

function parsePositiveInt(raw: string | null, fallback: number) {
  const num = Number(raw ?? fallback);
  return Number.isSafeInteger(num) && num > 0 ? num : fallback;
}

function parseCatalogQuery(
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

export function useHomeCatalog(catalog = false) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = parseCatalogQuery(searchParams, catalog ? 12 : 4);

  const categories = useCategoryControllerFindAll({
    query: { meta: { skipErrorToast: true } },
  });
  const shops = useShopControllerFindAll(undefined, {
    query: { meta: { skipErrorToast: true } },
  });
  const products = useProductControllerFindAll(query.findAllParams, {
    query: {
      placeholderData: keepPreviousData,
      meta: { skipErrorToast: true },
    },
  });

  function updateFilters(updates: Record<string, string | undefined>) {
    const next = new URLSearchParams(searchParams.toString());
    if (!('page' in updates)) next.delete('page');
    next.delete('view');
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const qs = next.toString();
    const url = qs ? `/products?${qs}` : '/products';
    if (catalog) router.replace(url, { scroll: false });
    else router.push(url);
  }

  return {
    ...query,
    categories,
    shops,
    products,
    updateFilters,
  };
}
