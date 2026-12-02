import type { ShopControllerFindMine200 } from '@/shared/api/models';
import { shopControllerFindMine } from '@/shared/api/query-generated/shops/shops';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

export const shopMembershipsQueryKey = ['pickup-shop-memberships'] as const;

type LegacyMembership = Omit<ShopControllerFindMine200['data'], 'createdAt'> & {
  joinedAt: string;
  status: string;
};

export function useShopMemberships(
  enabled: boolean,
  userId: string | undefined,
) {
  return useQuery({
    enabled,
    queryKey: [...shopMembershipsQueryKey, userId],
    queryFn: async ({ signal }) => {
      try {
        const response = (await shopControllerFindMine(undefined, signal)) as
          | ShopControllerFindMine200
          | (Omit<ShopControllerFindMine200, 'data'> & {
              data: LegacyMembership[];
            });

        // Support the existing backend while the single-membership API rolls out.
        if (!Array.isArray(response.data))
          return response as ShopControllerFindMine200;
        const active = response.data.filter(
          ({ status }) => status === 'ACTIVE',
        );
        const member =
          active.find(({ memberRole }) => memberRole === 'OWNER') ?? active[0];
        if (!member) return null;
        return { ...response, data: { ...member, createdAt: member.joinedAt } };
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 404) return null;
        throw error;
      }
    },
  });
}
