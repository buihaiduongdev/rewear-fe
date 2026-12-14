'use client';

import { useRouter } from 'next/navigation';

import { useQueryState } from 'nuqs';

import {
  followedShopsQueryKey,
  shopFollowQueryKey,
} from '@/modules/shop-follows/query-keys';
import {
  shopControllerFindFollowedShops,
  shopControllerUnfollow,
} from '@/shared/api/generated/shops/shops';
import { parseAsPage } from '@/shared/utils/search-params.util';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const PAGE_SIZE = 20;

export function useFollowedShops({
  userId,
  enabled,
}: {
  userId: string | undefined;
  enabled: boolean;
}) {
  const router = useRouter();
  const client = useQueryClient();
  const [pageNumber, setPageNumber] = useQueryState('page', parseAsPage);

  const query = useQuery({
    queryKey: [...followedShopsQueryKey(userId), pageNumber],
    queryFn: () =>
      shopControllerFindFollowedShops({ limit: PAGE_SIZE, page: pageNumber }),
    enabled,
  });

  const unfollow = useMutation({
    meta: { skipSuccessToast: true, skipErrorToast: true },
    mutationFn: (shopId: string) => shopControllerUnfollow(shopId),
    onSuccess: async (response, shopId) => {
      await client.cancelQueries({
        queryKey: shopFollowQueryKey(userId, shopId),
      });
      client.setQueryData(shopFollowQueryKey(userId, shopId), response);
      if (query.data?.data.data.length === 1 && pageNumber > 1) {
        void setPageNumber(pageNumber - 1);
      }
      await client.invalidateQueries({
        queryKey: followedShopsQueryKey(userId),
      });
    },
  });

  const page = query.data?.data;
  const total = page?.meta.totalItems ?? page?.data.length ?? 0;

  return {
    pageNumber,
    setPageNumber,
    query,
    unfollow,
    page,
    total,
    handleSearch: (value: string) =>
      router.push(`/products?search=${encodeURIComponent(value)}`),
  };
}
