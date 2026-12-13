import type {
  ProductControllerModerateBody,
  ProductControllerReviewDetail200,
  ProductControllerReviewQueue200,
  ProductControllerReviewQueueParams,
} from '@/shared/api/models';
import { orvalRequest } from '@/shared/api/orval-request';
import { useMutation, useQuery } from '@tanstack/react-query';

export const adminModerationQueueKey = ['/api/moderations'] as const;

type AdminModerationDetail = {
  data: ProductControllerReviewDetail200['data'] & {
    moderation: { version: number; reason: string | null };
  };
};

export function useAdminModerationQueue(
  params: ProductControllerReviewQueueParams,
) {
  return useQuery({
    queryKey: [...adminModerationQueueKey, params],
    queryFn: ({ signal }) =>
      orvalRequest<ProductControllerReviewQueue200>({
        method: 'GET',
        url: '/api/moderations',
        params,
        signal,
      }),
    meta: { skipErrorToast: true },
  });
}

export function useAdminModerationDetail(productId: string) {
  return useQuery({
    queryKey: [...adminModerationQueueKey, productId],
    queryFn: ({ signal }) =>
      orvalRequest<AdminModerationDetail>({
        method: 'GET',
        url: `/api/moderations/${encodeURIComponent(productId)}`,
        signal,
      }),
    enabled: Boolean(productId),
    meta: { skipErrorToast: true },
  });
}

export function useAdminListingDecision() {
  return useMutation({
    mutationFn: ({
      productId,
      data,
    }: {
      productId: string;
      data: ProductControllerModerateBody;
    }) =>
      orvalRequest<void>({
        method: 'POST',
        url: `/api/moderations/${encodeURIComponent(productId)}/decision`,
        data,
      }),
    meta: { skipErrorToast: true, skipSuccessToast: true },
  });
}

export function useAdminListingSuspension() {
  return useMutation({
    mutationFn: ({
      productId,
      data,
    }: {
      productId: string;
      data: { version: number; reason: string };
    }) =>
      orvalRequest<void>({
        method: 'POST',
        url: `/api/moderations/${encodeURIComponent(productId)}/suspend`,
        data,
      }),
    meta: { skipErrorToast: true, skipSuccessToast: true },
  });
}
