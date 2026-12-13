import { axiosClient } from '@/shared/api/axios-client';

type Envelope<T> = { data: T };

export type PublicShopRating = {
  id: string;
  shopId: string;
  buyerName?: string;
  stars: number;
  comment: string | null;
  mediaIds: string[];
  reply: string | null;
  revision: number;
  updatedAt: string;
  verifiedTransaction: boolean;
};

export type PrivateShopRating = PublicShopRating & {
  orderId: string;
  replyRevision: number;
  commentHidden: boolean;
  mediaHidden: boolean;
  replyHidden: boolean;
  invalidated: boolean;
  createdAt: string;
};

export type ShopRatingPage = {
  summary: {
    count: number;
    average: number | null;
    distribution: Record<string, number>;
    verifiedBuyerCount: number;
  };
  ratings: PublicShopRating[];
};

export const ratingsApi = {
  getShopRatings: (shopId: string, offset = 0) =>
    axiosClient.get<never, Envelope<ShopRatingPage>>(
      `/ratings/shops/${shopId}`,
      { params: { offset } },
    ),
  getMyRatings: (offset = 0) =>
    axiosClient.get<never, Envelope<PrivateShopRating[]>>('/ratings/mine', {
      params: { offset },
    }),
  upsertRating: (input: {
    orderId: string;
    stars: number;
    comment?: string | null;
  }) =>
    axiosClient.post<never, Envelope<PrivateShopRating>>('/ratings', {
      orderId: input.orderId,
      stars: input.stars,
      comment: input.comment?.trim() ? input.comment.trim() : null,
      mediaIds: [],
    }),
  replyToRating: (ratingId: string, shopId: string, text: string) =>
    axiosClient.post<never, Envelope<PublicShopRating>>(
      `/ratings/${ratingId}/reply`,
      { text: text.trim() },
      { headers: { 'X-Shop-Id': shopId } },
    ),
};
