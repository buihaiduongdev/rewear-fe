'use client';

import Link from 'next/link';

import { UserCheck, UserPlus } from 'lucide-react';

import { useFollowShop } from '../hooks/use-follow-shop';
import type { FollowShopButtonProps } from './FollowShopButton';

export function AccountFollowShopButton({
  shopId,
  variant = 'default',
  className = '',
}: FollowShopButtonProps) {
  const {
    isLoadingSession,
    enabled,
    following,
    isStateError,
    isBusy,
    refetchState,
    toggle,
  } = useFollowShop(shopId);

  if (isLoadingSession)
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

  if (isStateError)
    return (
      <button
        type="button"
        onClick={refetchState}
        className={`min-h-10 px-3.5 text-xs underline ${className}`}
      >
        Retry follow status
      </button>
    );

  return (
    <button
      type="button"
      disabled={isBusy}
      aria-pressed={following}
      onClick={toggle}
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
