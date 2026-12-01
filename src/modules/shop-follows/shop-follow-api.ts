import {
  shopControllerFollow,
  shopControllerFollowState,
  shopControllerListFollowedShops,
  shopControllerUnfollow,
} from '@/shared/api/generated/shops/shops';

export type ShopFollowState = Awaited<
  ReturnType<typeof shopControllerFollowState>
>['data'];

export const shopFollowApi = {
  list: shopControllerListFollowedShops,
  getState: shopControllerFollowState,
  follow: (shopId: string) => shopControllerFollow(shopId, {}),
  unfollow: shopControllerUnfollow,
};
