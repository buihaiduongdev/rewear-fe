import { shopControllerFindMine } from '@/shared/api/query-generated/shops/shops';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

export const shopMembershipsQueryKey = ['pickup-shop-memberships'] as const;

export function useShopMemberships(
  enabled: boolean,
  userId: string | undefined,
) {
  return useQuery({
    enabled,
    queryKey: [...shopMembershipsQueryKey, userId],
    queryFn: async ({ signal }) => {
      try {
        return await shopControllerFindMine(undefined, signal);
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 404) return null;
        throw error;
      }
    },
  });
}
