'use client';

import { useRouter } from 'next/navigation';

import { useProductControllerFindAll } from '@/shared/api/query-generated/products/products';
import { useShopControllerFindOne } from '@/shared/api/query-generated/shops/shops';
import { formatMonthYear } from '@/shared/utils/date';
import { parseAsPage } from '@/shared/utils/search-params.util';
import { useQueryState } from 'nuqs';

const PAGE_LIMIT = 12;

export function useShopStorefront(shopId: string) {
  const router = useRouter();
  const [page, setPage] = useQueryState('page', parseAsPage);

  const shopQuery = useShopControllerFindOne(shopId, {
    query: { retry: false, meta: { skipErrorToast: true } },
  });

  const productsQuery = useProductControllerFindAll(
    { 'filter.shopId': [shopId], page, limit: PAGE_LIMIT },
    {
      query: {
        enabled: Boolean(shopQuery.data?.data.id),
        meta: { skipErrorToast: true },
      },
    },
  );

  const shop = shopQuery.data?.data;
  const shopLogo = (shop as { logoUrl?: string | null } | undefined)?.logoUrl;
  const ownerVerified =
    (shop as { ownerVerified?: boolean } | undefined)?.ownerVerified === true;
  const followerCount =
    (shop as { followerCount?: number } | undefined)?.followerCount ?? 0;
  const location =
    (shop as { location?: string | null } | undefined)?.location ?? null;
  const products = productsQuery.data?.data.data ?? [];
  const totalItems =
    productsQuery.data?.data.meta.totalItems ?? products.length;
  const totalPages = Math.max(1, productsQuery.data?.data.meta.totalPages ?? 1);

  return {
    page,
    setPage,
    shop,
    shopLogo,
    ownerVerified,
    followerCount,
    location,
    joinedLabel: shop ? formatMonthYear(shop.createdAt) : '',
    isShopPending: shopQuery.isPending,
    isShopError: shopQuery.isError,
    products,
    totalItems,
    totalPages,
    isProductsPending: productsQuery.isPending,
    isProductsError: productsQuery.isError,
    isProductsFetching: productsQuery.isFetching,
    refetchProducts: () => void productsQuery.refetch(),
    handleSearch: (value: string) =>
      router.push(`/products?search=${encodeURIComponent(value)}`),
  };
}
