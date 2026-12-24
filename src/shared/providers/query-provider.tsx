'use client';

import { useEffect, useRef, useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  cartControllerAdd,
  getCartControllerFindMineQueryKey,
} from '@/shared/api/query-generated/cart/cart';
import { createQueryClient } from '@/shared/api/query-client';
import { ToastViewport } from '@/shared/components/ui/toast';
import { TOAST_DURATION_MS } from '@/shared/constants/toast';
import { useGuestCartStore } from '@/shared/stores/guest-cart.store';
import { useToastStore } from '@/shared/stores/toast.store';
import {
  MutationCache,
  QueryCache,
  QueryClientProvider,
  useQueryClient,
} from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { isAxiosError } from 'axios';
import { useSession } from 'next-auth/react';

function GuestCartSync() {
  const { data: session, status } = useSession();
  const queryClient = useQueryClient();
  const productIds = useGuestCartStore((s) => s.productIds);
  const hydrated = useGuestCartStore((s) => s.hydrated);
  const hydrate = useGuestCartStore((s) => s.hydrate);
  const remove = useGuestCartStore((s) => s.remove);
  const addToast = useToastStore((s) => s.addToast);
  const syncingRef = useRef(false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (
      !hydrated ||
      status !== 'authenticated' ||
      session?.error ||
      !session?.user.id ||
      productIds.length === 0 ||
      syncingRef.current
    ) {
      return;
    }

    const userId = session.user.id;
    const accessToken = session.user.accessToken;
    const idsToMerge = [...productIds];
    syncingRef.current = true;

    void (async () => {
      let added = 0;
      let skipped = 0;

      for (const productId of idsToMerge) {
        try {
          await cartControllerAdd(
            productId,
            accessToken
              ? { headers: { Authorization: `Bearer ${accessToken}` } }
              : {},
          );
          remove(productId);
          added += 1;
        } catch (error) {
          const httpStatus = isAxiosError(error)
            ? error.response?.status
            : undefined;
          // Only drop items the server permanently rejected; keep aborted/network
          // failures in localStorage so they retry cleanly after redirect/reload.
          if (
            httpStatus === 400 ||
            httpStatus === 403 ||
            httpStatus === 404 ||
            httpStatus === 409
          ) {
            remove(productId);
            skipped += 1;
          }
        }
      }

      if (added > 0) {
        await queryClient.invalidateQueries({
          queryKey: [...getCartControllerFindMineQueryKey(), userId],
        });
      }
      if (added > 0 && skipped > 0) {
        addToast({
          type: 'info',
          title: 'Cart updated',
          description: `${added} ${added === 1 ? 'item' : 'items'} added, ${skipped} unavailable or from your shop.`,
          durationMs: TOAST_DURATION_MS.DEFAULT,
        });
      } else if (added > 0) {
        addToast({
          type: 'success',
          title: 'Saved items added to cart',
          description: `${added} ${added === 1 ? 'item' : 'items'} synced to your cart.`,
          durationMs: TOAST_DURATION_MS.DEFAULT,
        });
      } else if (skipped > 0) {
        addToast({
          type: 'info',
          title: 'Some saved items could not be added',
          description: `${skipped} ${skipped === 1 ? 'item is' : 'items are'} no longer available or belong to your shop.`,
          durationMs: TOAST_DURATION_MS.DEFAULT,
        });
      }
      syncingRef.current = false;
    })();
  }, [hydrated, status, session, productIds, remove, queryClient, addToast]);

  return null;
}

function showErrorToast(
  error: unknown,
  durationMs = TOAST_DURATION_MS.DEFAULT,
) {
  useToastStore.getState().addToast({
    type: 'error',
    durationMs,
    title: 'Request failed',
    description: getApiErrorMessage(error),
  });
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => {
    return createQueryClient(
      new MutationCache({
        onError: (error, _, __, mutation) => {
          if (mutation.options.meta?.skipErrorToast) return;

          showErrorToast(
            error,
            typeof mutation.options.meta?.toastDurationMs === 'number'
              ? mutation.options.meta.toastDurationMs
              : undefined,
          );
        },
      }),
      new QueryCache({
        onError: (error, query) => {
          const status = isAxiosError(error) ? error.response?.status : null;
          if (
            query.options.meta?.skipErrorToast ||
            query.state.data !== undefined ||
            status === 401 ||
            status === 403 ||
            status === 404
          ) {
            return;
          }

          showErrorToast(error);
        },
      }),
    );
  });

  return (
    <QueryClientProvider client={queryClient}>
      <GuestCartSync />
      {children}
      <ToastViewport />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
