'use client';

import { ratingsControllerShop } from '@/shared/api/generated/shop-ratings/shop-ratings';
import { useQuery } from '@tanstack/react-query';

export function useShopRatings(shopId: string) {
  return useQuery({
    queryKey: ['ratings', 'shop', shopId],
    queryFn: () => ratingsControllerShop(shopId, { offset: 0 }),
    enabled: Boolean(shopId),
  });
}
