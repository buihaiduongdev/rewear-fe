'use client';

import { useEffect, useSyncExternalStore } from 'react';

import { CheckoutControllerFind200DataStatus } from '@/shared/api/models';
import { useCheckoutControllerFind } from '@/shared/api/query-generated/checkout/checkout';
import { clearActiveCheckout } from '@/shared/utils/checkout-session';
import { isAxiosError } from 'axios';

export function useActiveCartCheckout(enabled: boolean, userId?: string) {
  const storedCheckoutId = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener('storage', onStoreChange);
      return () => window.removeEventListener('storage', onStoreChange);
    },
    () => sessionStorage.getItem('activeCheckoutId'),
    () => null,
  );

  const reservation = useCheckoutControllerFind(storedCheckoutId ?? '', {
    query: {
      enabled: enabled && Boolean(storedCheckoutId),
      queryKey: ['/api/checkouts', storedCheckoutId, userId],
      retry: false,
      meta: { skipErrorToast: true },
    },
  });
  const checkoutStatus = reservation.data?.data.status;
  const reservationClosed =
    (checkoutStatus !== undefined &&
      checkoutStatus !== CheckoutControllerFind200DataStatus.HELD) ||
    (isAxiosError(reservation.error) &&
      reservation.error.response?.status === 404);
  const activeCheckoutId =
    enabled && !reservationClosed ? storedCheckoutId : null;

  useEffect(() => {
    if (enabled && storedCheckoutId && reservationClosed) {
      clearActiveCheckout(storedCheckoutId);
    }
  }, [enabled, reservationClosed, storedCheckoutId]);
  return activeCheckoutId;
}
