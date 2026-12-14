'use client';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  shopControllerFollow,
  shopControllerFollowState,
  shopControllerUnfollow,
} from '@/shared/api/generated/shops/shops';
import { useToastStore } from '@/shared/stores/toast.store';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

import { followedShopsQueryKey, shopFollowQueryKey } from '../query-keys';

export function useFollowShop(shopId: string) {
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const stateQuery = useQuery({
    queryKey: shopFollowQueryKey(session?.user.id, shopId),
    queryFn: () => shopControllerFollowState(shopId),
    enabled: Boolean(enabled && shopId),
  });

  const following = stateQuery.data?.data.following ?? false;

  const toggleMutation = useMutation({
    meta: { skipSuccessToast: true, skipErrorToast: true },
    mutationFn: () =>
      following
        ? shopControllerUnfollow(shopId)
        : shopControllerFollow(shopId, {}),
    onSuccess: async (res) => {
      await queryClient.cancelQueries({
        queryKey: shopFollowQueryKey(session?.user.id, shopId),
      });
      queryClient.setQueryData(
        shopFollowQueryKey(session?.user.id, shopId),
        res,
      );
      void queryClient.invalidateQueries({
        queryKey: followedShopsQueryKey(session?.user.id),
      });
    },
    onError: (err) => {
      addToast({
        type: 'error',
        title: 'Could not update follow status',
        description: getApiErrorMessage(err),
        durationMs: 4000,
      });
    },
  });

  return {
    isLoadingSession: status === 'loading',
    enabled,
    following,
    isStateError: stateQuery.isError,
    isBusy: stateQuery.isPending || toggleMutation.isPending,
    refetchState: () => void stateQuery.refetch(),
    toggle: () => toggleMutation.mutate(),
  };
}
