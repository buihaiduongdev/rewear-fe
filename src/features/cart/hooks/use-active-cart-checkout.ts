'use client';

import { useCheckoutControllerFindActive } from '@/shared/api/query-generated/checkout/checkout';
import { activeCheckoutQueryKey } from '@/shared/utils/checkout-session';

export function useActiveCartCheckout(enabled: boolean, userId?: string) {
  const active = useCheckoutControllerFindActive({
    query: {
      enabled,
      queryKey: activeCheckoutQueryKey(userId),
      retry: false,
      meta: { skipErrorToast: true },
    },
  });
  return enabled ? (active.data?.data?.id ?? null) : null;
}
