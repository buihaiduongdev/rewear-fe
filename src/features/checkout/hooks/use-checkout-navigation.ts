'use client';

import { useEffect } from 'react';

import { useRouter } from 'next/navigation';

import { useCheckoutControllerFindActive } from '@/shared/api/query-generated/checkout/checkout';
import { activeCheckoutQueryKey } from '@/shared/utils/checkout-session';

import type { CheckoutWithCoinsData } from '../types';

export function useCheckoutNavigation(
  id: string,
  data: CheckoutWithCoinsData | undefined,
  enabled: boolean,
  userId?: string,
) {
  const router = useRouter();
  const active = useCheckoutControllerFindActive({
    query: {
      enabled: !id && enabled,
      queryKey: activeCheckoutQueryKey(userId),
      retry: false,
      meta: { skipErrorToast: true },
    },
  });

  useEffect(() => {
    if (id || !enabled || active.isPending) return;
    const activeId = active.data?.data?.id;
    if (activeId) {
      router.replace(`/checkout?id=${activeId}`);
      return;
    }
    if (
      typeof window !== 'undefined' &&
      !(window as unknown as { Cypress?: unknown }).Cypress
    ) {
      router.replace('/cart');
    }
  }, [active.data?.data?.id, active.isPending, enabled, id, router]);

  useEffect(() => {
    if (
      data?.status === 'CANCELLED' &&
      typeof window !== 'undefined' &&
      !(window as unknown as { Cypress?: unknown }).Cypress
    ) {
      router.replace('/cart');
    }
  }, [data?.status, router]);
}
