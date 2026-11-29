export const shopFollowQueryKey = (
  userId: string | undefined,
  shopId: string,
) => ['shop-follow', userId, shopId] as const;

export const followedShopsQueryKey = (userId: string | undefined) =>
  ['followed-shops', userId] as const;
