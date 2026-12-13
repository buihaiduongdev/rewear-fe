import type { ModerationControllerFindAllParams } from '@/shared/api/models';
import {
  getModerationControllerFindAllQueryKey,
  useModerationControllerFindAll,
  useModerationControllerFindOne,
  useModerationControllerModerate,
  useModerationControllerSuspend,
} from '@/shared/api/query-generated/moderation/moderation';

export const adminModerationQueueKey = getModerationControllerFindAllQueryKey();

export function useAdminModerationQueue(
  params: ModerationControllerFindAllParams,
) {
  return useModerationControllerFindAll(params, {
    query: { meta: { skipErrorToast: true } },
  });
}

export function useAdminModerationDetail(productId: string) {
  return useModerationControllerFindOne(productId, {
    query: { enabled: Boolean(productId), meta: { skipErrorToast: true } },
  });
}

export function useAdminListingDecision() {
  return useModerationControllerModerate({
    mutation: { meta: { skipErrorToast: true, skipSuccessToast: true } },
  });
}

export function useAdminListingSuspension() {
  return useModerationControllerSuspend({
    mutation: { meta: { skipErrorToast: true, skipSuccessToast: true } },
  });
}
