import {
  followedShopsControllerList,
  shopFollowAliasControllerFollow,
  shopFollowAliasControllerState,
  shopFollowAliasControllerUnfollow,
} from '@/shared/api/generated/follow-shop/follow-shop';

export type ShopFollowState = Awaited<
  ReturnType<typeof shopFollowAliasControllerState>
>['data'];

export const shopFollowApi = {
  list: followedShopsControllerList,
  getState: shopFollowAliasControllerState,
  follow: (shopId: string) => shopFollowAliasControllerFollow(shopId, {}),
  unfollow: shopFollowAliasControllerUnfollow,
};
