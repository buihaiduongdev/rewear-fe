'use client';

import { usePathname, useSearchParams } from 'next/navigation';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { TOAST_DURATION_MS } from '@/shared/constants/toast';
import { useToastStore } from '@/shared/stores/toast.store';
import { useSession } from 'next-auth/react';

import {
  useAddToWishlist,
  useRemoveFromWishlist,
  useWishlist,
} from './use-wishlist';

export function useSaveToWishlist(productId: string) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const params = useSearchParams();
  const wishlist = useWishlist();
  const add = useAddToWishlist();
  const remove = useRemoveFromWishlist();
  const addToast = useToastStore((state) => state.addToast);

  const isSaved = Boolean(
    wishlist.data?.data?.items.some((item) => item.productId === productId),
  );

  const toggle = () => {
    const onError = (error: unknown) =>
      addToast({
        type: 'error',
        title: 'Could not update your wishlist',
        description: getApiErrorMessage(error),
        durationMs: TOAST_DURATION_MS.DEFAULT,
      });
    if (isSaved) {
      remove.mutate({ productId }, { onError });
    } else {
      add.mutate({ productId, data: {} }, { onError });
    }
  };

  return {
    isAuthenticated: status === 'authenticated' && !session?.error,
    loginCallbackUrl: `${pathname}${params.size ? `?${params}` : ''}`,
    isSaved,
    isPending: add.isPending || remove.isPending,
    toggle,
  };
}
