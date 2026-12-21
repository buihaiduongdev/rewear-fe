'use client';

import { type RefObject, useState } from 'react';

import { useRouter } from 'next/navigation';

import { cartQueryKey } from '@/modules/cart/hooks/use-cart';
import type {
  useCheckoutControllerCancel,
  useCheckoutControllerCreate,
} from '@/shared/api/query-generated/checkout/checkout';
import {
  activeCheckoutQueryKey,
  getCheckoutRequest,
  resumeCheckoutFromConflict,
} from '@/shared/utils/checkout-session';
import { useQueryClient } from '@tanstack/react-query';

import type { CheckoutWithCoinsData } from '../types';

export function useCheckoutReservation({
  data,
  userId,
  selectedAddress,
  availableItems,
  paymentSelectionLocked,
  placementRef,
  cancel,
  create,
  refresh,
}: {
  data?: CheckoutWithCoinsData;
  userId?: string;
  selectedAddress: string;
  availableItems: { productId: string }[];
  paymentSelectionLocked: boolean;
  placementRef: RefObject<boolean>;
  cancel: ReturnType<typeof useCheckoutControllerCancel>;
  create: ReturnType<typeof useCheckoutControllerCreate>;
  refresh: () => Promise<unknown>;
}) {
  const router = useRouter();
  const client = useQueryClient();
  const [cancelOpen, setCancelOpen] = useState(false);
  const cancelReservation = (checkoutId: string, onSuccess: () => void) => {
    placementRef.current = true;
    cancel.mutate(
      { id: checkoutId },
      {
        onSettled: () => {
          placementRef.current = false;
        },
        onSuccess: () => {
          onSuccess();
          void client.invalidateQueries({ queryKey: cartQueryKey(userId) });
          void client.invalidateQueries({
            queryKey: activeCheckoutQueryKey(userId),
          });
        },
      },
    );
  };

  const handleCancelAndReturnToCart = () => {
    if (paymentSelectionLocked || placementRef.current) return;
    if (data?.id && data.status === 'HELD') {
      cancelReservation(data.id, () => router.push('/cart'));
      return;
    }
    void client.invalidateQueries({ queryKey: activeCheckoutQueryKey(userId) });
    router.push('/cart');
  };

  const handleCancelCheckout = () => {
    if (!data || paymentSelectionLocked || placementRef.current) return;
    cancelReservation(data.id, () => {
      setCancelOpen(false);
      void refresh();
    });
  };

  const reserve = () => {
    if (!availableItems.length || !selectedAddress) return;
    const productIds = availableItems.map((i) => i.productId).sort();
    const { key, data } = getCheckoutRequest(
      userId,
      selectedAddress,
      productIds,
    );
    create.mutate(
      { data },
      {
        onSuccess: (response) => {
          sessionStorage.removeItem(key);
          void client.invalidateQueries({
            queryKey: cartQueryKey(userId),
          });
          void client.invalidateQueries({
            queryKey: activeCheckoutQueryKey(userId),
          });
          router.replace(`/checkout?id=${response.data.id}`);
        },
        onError: (error) => {
          const currentCheckout = resumeCheckoutFromConflict(error);
          if (currentCheckout) router.replace(currentCheckout);
        },
      },
    );
  };

  return {
    cancelOpen,
    setCancelOpen,
    handleCancelAndReturnToCart,
    handleCancelCheckout,
    reserve,
  };
}
