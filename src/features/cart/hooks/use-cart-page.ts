'use client';

import { useState } from 'react';

import { useRouter } from 'next/navigation';

import {
  cartQueryKey,
  useCart,
  useRemoveCartItem,
} from '@/modules/cart/hooks/use-cart';
import { useAddToWishlist } from '@/modules/wishlist/hooks/use-wishlist';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { useCheckoutControllerCreate } from '@/shared/api/query-generated/checkout/checkout';
import { useUserAddressControllerFindAll } from '@/shared/api/query-generated/user-addresses/user-addresses';
import {
  activeCheckoutQueryKey,
  getCheckoutRequest,
  resumeCheckoutFromConflict,
} from '@/shared/utils/checkout-session';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

import { useActiveCartCheckout } from './use-active-cart-checkout';

export function useCartPage() {
  const router = useRouter();
  const cart = useCart();
  const remove = useRemoveCartItem();
  const addToWishlist = useAddToWishlist();
  const data = cart.data?.data;
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const userId = session?.user.id;
  const activeCheckoutId = useActiveCartCheckout(enabled, userId);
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
    const { key, data } = getCheckoutRequest(
      userId,
      chosenAddressId,
      productIds,
    );
    create.mutate(
      { data },
      {
        onSuccess: (response: { data: { id: string } }) => {
          sessionStorage.removeItem(key);
          void client.invalidateQueries({
            queryKey: cartQueryKey(session?.user.id),
          });
          void client.invalidateQueries({
            queryKey: activeCheckoutQueryKey(session?.user.id),
          });
          router.push(`/checkout?id=${response.data.id}`);
        },
        onError: (err: unknown) => {
          const currentCheckout = resumeCheckoutFromConflict(err);
          if (currentCheckout) {
            router.push(currentCheckout);
            return;
          }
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
