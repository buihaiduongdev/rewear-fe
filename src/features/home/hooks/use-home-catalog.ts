'use client';

import { useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';

import { useQueryStates } from 'nuqs';

import { useCategoryControllerFindAll } from '@/shared/api/query-generated/categories/categories';
import { useProductControllerFindAll } from '@/shared/api/query-generated/products/products';
import { useShopControllerFindAll } from '@/shared/api/query-generated/shops/shops';
import { keepPreviousData } from '@tanstack/react-query';

import {
  type CatalogQueryValues,
  buildCatalogFindAllParams,
  createCatalogParsers,
  parseOptionalPositiveInt,
  serializeCatalogPath,
} from '../utils/catalog-query.util';

export function useHomeCatalog(catalog = false) {
  const router = useRouter();
  const defaultLimit = catalog ? 12 : 4;
  const parsers = useMemo(
    () => createCatalogParsers(defaultLimit),
    [defaultLimit],
  );
  const [queryValues, setQueryValues] = useQueryStates(parsers, {
    history: catalog ? 'replace' : 'push',
    scroll: false,
  });

  const normalizedQuery: CatalogQueryValues = useMemo(
    () => ({
      ...queryValues,
      page: queryValues.page > 0 ? queryValues.page : 1,
      limit: queryValues.limit > 0 ? queryValues.limit : defaultLimit,
    }),
    [defaultLimit, queryValues],
  );
  const findAllParams = buildCatalogFindAllParams(normalizedQuery, defaultLimit);

  const categories = useCategoryControllerFindAll({
    query: { meta: { skipErrorToast: true } },
  });
  const shops = useShopControllerFindAll(undefined, {
    query: { meta: { skipErrorToast: true } },
  });
  const products = useProductControllerFindAll(findAllParams, {
    query: {
      placeholderData: keepPreviousData,
      meta: { skipErrorToast: true },
    },
  });

  const updateFilters = useCallback(
    (updates: Record<string, string | undefined>) => {
      const nextPatch: Partial<{
        [K in keyof CatalogQueryValues]: CatalogQueryValues[K] | null;
      }> = {};

      if (!('page' in updates)) {
        nextPatch.page = null;
      }

      for (const [key, value] of Object.entries(updates)) {
        if (key === 'page' || key === 'limit') {
          nextPatch[key] = parseOptionalPositiveInt(value);
        } else if (key in parsers) {
          nextPatch[key as Exclude<keyof CatalogQueryValues, 'page' | 'limit'>] =
            value || null;
        }
      }

      if (catalog) {
        void setQueryValues(nextPatch);
      } else {
        const merged: Partial<CatalogQueryValues> = {
          ...normalizedQuery,
          ...(!('limit' in updates) && { limit: undefined }),
          ...Object.fromEntries(
            Object.entries(nextPatch).map(([k, v]) => [
              k,
              v === null ? undefined : v,
            ]),
          ),
        };
        router.push(serializeCatalogPath(merged, 12));
      }
    },
    [catalog, normalizedQuery, parsers, router, setQueryValues],
  );

  return {
    ...normalizedQuery,
    findAllParams,
    categories,
    shops,
    products,
    updateFilters,
  };
}
