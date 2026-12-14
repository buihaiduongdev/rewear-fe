'use client';

import { useRouter } from 'next/navigation';

import { ratingsControllerShop } from '@/shared/api/generated/shop-ratings/shop-ratings';
import { useProductControllerFindAll } from '@/shared/api/query-generated/products/products';
import { useShopControllerFindOne } from '@/shared/api/query-generated/shops/shops';
import { formatMonthYear } from '@/shared/utils/date';
import { parseAsPage } from '@/shared/utils/search-params.util';
import { useQuery } from '@tanstack/react-query';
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

  const ratingsQuery = useQuery({
    queryKey: ['/api/ratings/shops', shopId],
    queryFn: ({ signal }) =>
      ratingsControllerShop(shopId, { offset: 0 }, { signal }),
    enabled: Boolean(shopQuery.data?.data.id),
    retry: false,
    meta: { skipErrorToast: true },
  });

  const shop = shopQuery.data?.data;
  const shopLogo = (shop as { logoUrl?: string | null } | undefined)?.logoUrl;
  const ownerVerified =
    (shop as { ownerVerified?: boolean } | undefined)?.ownerVerified === true;
  const products = productsQuery.data?.data.data ?? [];
  const totalItems =
    productsQuery.data?.data.meta.totalItems ?? products.length;
  const totalPages = Math.max(1, productsQuery.data?.data.meta.totalPages ?? 1);
  const ratingSummary = ratingsQuery.data?.data.summary;
  const reviews = ratingsQuery.data?.data.ratings.slice(0, 4) ?? [];

  return {
    page,
    setPage,
    shop,
    shopLogo,
    ownerVerified,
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
    ratingSummary,
    isRatingsError: ratingsQuery.isError,
    reviews,
    handleSearch: (value: string) =>
      router.push(`/products?search=${encodeURIComponent(value)}`),
  };
}
