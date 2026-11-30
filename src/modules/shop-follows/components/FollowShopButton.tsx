'use client';

import Link from 'next/link';

import { shopFollowApi } from '@/modules/shop-follows/shop-follow-api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { useToastStore } from '@/shared/stores/toast.store';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UserCheck, UserPlus } from 'lucide-react';
import { useSession } from 'next-auth/react';

import { followedShopsQueryKey, shopFollowQueryKey } from '../query-keys';

type FollowShopButtonProps = {
  shopId: string;
  shopName: string;
  variant?: 'default' | 'accent';
  className?: string;
};

export function FollowShopButton(props: FollowShopButtonProps) {
  const { data: session, status } = useSession();
  return (
    <AccountFollowShopButton
      key={`${session?.user.id ?? status}:${props.shopId}`}
      {...props}
    />
  );
}

function AccountFollowShopButton({
  shopId,
  shopName,
  variant = 'default',
  className = '',
}: FollowShopButtonProps) {
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const stateQuery = useQuery({
    queryKey: shopFollowQueryKey(session?.user.id, shopId),
    queryFn: () => shopFollowApi.getState(shopId),
    enabled: Boolean(enabled && shopId),
  });

  const following = stateQuery.data?.data.following ?? false;

  const toggleMutation = useMutation({
    meta: { skipSuccessToast: true, skipErrorToast: true },
    mutationFn: () =>
      following ? shopFollowApi.unfollow(shopId) : shopFollowApi.follow(shopId),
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
      addToast({
        type: 'info',
        title: res.data.following
          ? `Following ${shopName}`
          : `Unfollowed ${shopName}`,
        durationMs: 3000,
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

  if (status === 'loading')
    return (
      <button disabled className="min-h-10 px-3.5 text-xs">
        Loading follow status…
      </button>
    );

  if (!enabled) {
    return (
      <Link
        href={`/login?callbackUrl=${encodeURIComponent(`/shops/${shopId}`)}`}
        className={`border-rewear-border bg-rewear-surface hover:bg-rewear-soft inline-flex min-h-10 items-center justify-center gap-1.5 border px-3.5 text-xs font-semibold transition ${className}`}
      >
        <UserPlus size={14} aria-hidden="true" />
        Follow shop
      </Link>
    );
  }

  if (stateQuery.isError)
    return (
      <button
        type="button"
        onClick={() => void stateQuery.refetch()}
        className={`min-h-10 px-3.5 text-xs underline ${className}`}
      >
        Retry follow status
      </button>
    );

  return (
    <button
      type="button"
      disabled={stateQuery.isPending || toggleMutation.isPending}
      aria-pressed={following}
      onClick={() => toggleMutation.mutate()}
      className={`inline-flex min-h-10 items-center justify-center gap-1.5 border px-3.5 text-xs font-semibold transition disabled:opacity-50 ${
        following
          ? 'border-rewear-text bg-rewear-text text-white'
          : variant === 'accent'
            ? 'border-rewear-accent bg-rewear-accent text-rewear-text hover:opacity-80'
            : 'border-rewear-border bg-rewear-surface text-rewear-text hover:bg-rewear-soft'
      } ${className}`}
    >
      {following ? (
        <>
          <UserCheck size={14} aria-hidden="true" />
          Following
        </>
      ) : (
        <>
          <UserPlus size={14} aria-hidden="true" />
          Follow shop
        </>
      )}
    </button>
  );
}
