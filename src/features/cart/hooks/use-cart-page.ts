'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

import { useRouter } from 'next/navigation';

import {
  cartQueryKey,
  useCart,
  useRemoveCartItem,
} from '@/modules/cart/hooks/use-cart';
import { useAddToWishlist } from '@/modules/wishlist/hooks/use-wishlist';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { CheckoutControllerFind200DataStatus } from '@/shared/api/models';
import {
  useCheckoutControllerCreate,
  useCheckoutControllerFind,
} from '@/shared/api/query-generated/checkout/checkout';
import { useUserAddressControllerFindAll } from '@/shared/api/query-generated/user-addresses/user-addresses';
import { clearActiveCheckout } from '@/shared/utils/checkout-session';
import { useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useSession } from 'next-auth/react';

export function useCartPage() {
  const router = useRouter();
  const cart = useCart();
  const remove = useRemoveCartItem();
  const addToWishlist = useAddToWishlist();
  const data = cart.data?.data;
  const storedCheckoutId = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener('storage', onStoreChange);
      return () => window.removeEventListener('storage', onStoreChange);
    },
    () => sessionStorage.getItem('activeCheckoutId'),
    () => null,
  );

  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const userId = session?.user.id;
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
  const client = useQueryClient();
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [excluded, setExcluded] = useState<{
    userId?: string;
    ids: Set<string>;
  }>();

  const addresses = useUserAddressControllerFindAll({
    query: {
      enabled: enabled,
      queryKey: ['/api/user-addresses', session?.user.id],
    },
  });

  const create = useCheckoutControllerCreate({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const allCartItems = data?.groups.flatMap((g) => g.items) ?? [];
  const excludedIds = excluded?.userId === userId ? excluded?.ids : undefined;
  const selectedItems = allCartItems.filter(
    (item) =>
      item.availability === 'AVAILABLE' &&
      item.product &&
      !excludedIds?.has(item.productId),
  );
  const selectedIds = new Set(selectedItems.map((item) => item.productId));
  const displayCount = selectedItems.length;
  const displayTotal = selectedItems.reduce(
    (total, item) => total + (item.product?.price ?? 0),
    0,
  );

  const toggleSelection = (productId: string, checked: boolean) => {
    setExcluded((previous) => {
      const ids = new Set(
        previous?.userId === userId ? previous?.ids : undefined,
      );
      if (checked) ids.delete(productId);
      else ids.add(productId);
      return { userId, ids };
    });
  };

  const handleContinueToCheckout = (customAddressId?: string) => {
    setCreateError(null);
    if (!enabled) {
      router.push('/login?callbackUrl=/cart');
      return;
    }

    if (activeCheckoutId || create.isPending || !selectedItems.length) return;

    const chosenAddressId =
      customAddressId ||
      addresses.data?.data.find((a) => a.isDefault)?.id ||
      addresses.data?.data[0]?.id;

    if (!chosenAddressId) {
      setAddressModalOpen(true);
      return;
    }

    const productIds = selectedItems.map((item) => item.productId).sort();
    const key = `rewear.checkout.request:${session?.user.id}:${chosenAddressId}:${productIds.join(',')}`;
    let requestId =
      typeof window !== 'undefined' ? sessionStorage.getItem(key) : null;
    if (!requestId) {
      requestId = crypto.randomUUID();
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(key, requestId);
      }
    }

    create.mutate(
      { data: { requestId, addressId: chosenAddressId, productIds } },
      {
        onSuccess: (response: { data: { id: string } }) => {
          if (typeof window !== 'undefined') {
            sessionStorage.setItem('activeCheckoutId', response.data.id);
            sessionStorage.removeItem(key);
            window.dispatchEvent(new Event('storage'));
          }
          void client.invalidateQueries({
            queryKey: cartQueryKey(session?.user.id),
          });
          router.push(`/checkout?id=${response.data.id}`);
        },
        onError: (err: unknown) => {
          setCreateError(getApiErrorMessage(err));
        },
      },
    );
  };

  const handleSaveForLater = (productId: string) => {
    if (!enabled) {
      router.push('/login?callbackUrl=/cart');
      return;
    }
    addToWishlist.mutate(
      { productId, data: {} },
      { onSuccess: () => remove.mutate({ productId }) },
    );
  };

  return {
    cart,
    remove,
    addToWishlist,
    data,
    activeCheckoutId,
    addressModalOpen,
    setAddressModalOpen,
    createError,
    addresses,
    create,
    displayCount,
    displayTotal,
    selectedIds,
    toggleSelection,
    handleContinueToCheckout,
    handleSaveForLater,
  };
}
