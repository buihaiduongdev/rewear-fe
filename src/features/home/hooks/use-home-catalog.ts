'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { useCategoryControllerFindAll } from '@/shared/api/query-generated/categories/categories';
import { useProductControllerFindAll } from '@/shared/api/query-generated/products/products';
import { useShopControllerFindAll } from '@/shared/api/query-generated/shops/shops';
import { keepPreviousData } from '@tanstack/react-query';

import { parseCatalogQuery } from '../utils/catalog-query.util';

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
