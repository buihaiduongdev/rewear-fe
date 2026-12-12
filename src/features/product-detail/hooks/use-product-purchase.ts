'use client';

import { useRef, useState } from 'react';

import { useRouter } from 'next/navigation';

import {
  cartQueryKey,
  useAddCartItem,
  useCart,
} from '@/modules/cart/hooks/use-cart';
import { getApiErrorMessage } from '@/shared/api/api-error';
import type { ProductControllerFindOne200Data } from '@/shared/api/models';
import { cartControllerAdd } from '@/shared/api/query-generated/cart/cart';
import {
  checkoutControllerCreate,
  checkoutControllerFind,
} from '@/shared/api/query-generated/checkout/checkout';
import { useUserAddressControllerFindAll } from '@/shared/api/query-generated/user-addresses/user-addresses';
import { TOAST_DURATION_MS } from '@/shared/constants/toast';
import { useToastStore } from '@/shared/stores/toast.store';
import {
  getCheckoutRequest,
  resumeCheckoutFromConflict,
  storeActiveCheckout,
} from '@/shared/utils/checkout-session';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export function useProductPurchase(
  product: ProductControllerFindOne200Data | undefined,
) {
  const router = useRouter();
  const { data: session, status: authStatus } = useSession();
  const addToast = useToastStore((s) => s.addToast);
  const cart = useCart();
  const addCartItem = useAddCartItem();
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const buyingRef = useRef(false);
  const client = useQueryClient();
  const userId = session?.user?.id;
  const addresses = useUserAddressControllerFindAll({
    query: { enabled: false, queryKey: ['/api/user-addresses', userId] },
  });
  const savedAddresses = addresses.data?.data ?? [];
  const preferredAddress =
    savedAddresses.find((address) => address.isDefault) ?? savedAddresses[0];
  const alreadyInCart = cart.data?.data.groups.some((group) =>
    group.items.some((item) => item.productId === product?.id),
  );
  const handleAddToCart = () => {
    if (!product) return;
    if (authStatus !== 'authenticated' || session?.error) {
      router.push(
        `/login?callbackUrl=${encodeURIComponent(`/products/${product.id}`)}`,
      );
      return;
    }

    addCartItem.mutate(
      { productId: product.id, data: {} },
      {
        onSuccess: () => {
          addToast({
            type: 'success',
            title: 'Added to cart',
            description: [product.title, product.size]
              .filter(Boolean)
              .join(' · '),
            durationMs: TOAST_DURATION_MS.DEFAULT,
            href: '/cart',
            actionLabel: 'View cart',
          });
        },
        onError: (err) => {
          addToast({
            type: 'error',
            title: 'Could not add to cart',
            description: getApiErrorMessage(err),
            durationMs: TOAST_DURATION_MS.DEFAULT,
          });
        },
      },
    );
  };

  const purchase = useMutation({
    mutationFn: async ({
      productId,
      selectedAddressId,
    }: {
      productId: string;
      selectedAddressId?: string;
    }) => {
      const activeId = sessionStorage.getItem('activeCheckoutId');
      if (activeId) {
        const { data: active } = await checkoutControllerFind(activeId);
        if (
          active.status === 'HELD' &&
          active.expiresAt &&
          Date.parse(active.expiresAt) > Date.now()
        ) {
          const items = active.orders.flatMap((order) => order.items);
          const matchesItem =
            items.length === 1 && items[0].productId === productId;
          return { checkoutId: activeId, resumeExisting: !matchesItem };
        }
      }
      let addressId = selectedAddressId;
      if (!addressId) {
        const { data } = await addresses.refetch({ throwOnError: true });
        const choices = data?.data ?? [];
        addressId = (choices.find((address) => address.isDefault) ?? choices[0])
          ?.id;
      }
      if (!addressId) return null;

      if (!alreadyInCart) {
        const queryKey = cartQueryKey(userId);
        await client.cancelQueries({ queryKey });
        const cartResponse = await cartControllerAdd(productId, {});
        client.setQueryData(queryKey, cartResponse);
      }
      const { key, data: request } = getCheckoutRequest(userId, addressId, [
        productId,
      ]);
      const { data: checkout } = await checkoutControllerCreate(request);
      sessionStorage.removeItem(key);
      if (checkout.status !== 'HELD')
        throw new Error('This item could not be reserved.');
      storeActiveCheckout(checkout.id);
      return { checkoutId: checkout.id, resumeExisting: false };
    },
    meta: { skipSuccessToast: true, skipErrorToast: true },
    onSuccess: (result) => {
      if (!result) {
        setAddressModalOpen(true);
        return;
      }
      const href = `/checkout?id=${encodeURIComponent(result.checkoutId)}`;
      if (result.resumeExisting) {
        addToast({
          type: 'info',
          title: 'You already have a checkout in progress',
          description: 'Finish or cancel it before starting another checkout.',
          href,
          actionLabel: 'Resume checkout',
          durationMs: TOAST_DURATION_MS.DEFAULT,
        });
        return;
      }
      router.push(href);
    },
    onError: (error) => {
      const currentCheckout = resumeCheckoutFromConflict(error);
      if (currentCheckout) {
        router.push(currentCheckout);
        return;
      }
      addToast({
        type: 'error',
        title: 'Could not process purchase',
        description: getApiErrorMessage(error),
        durationMs: TOAST_DURATION_MS.DEFAULT,
      });
    },
    onSettled: () => {
      buyingRef.current = false;
      void client.invalidateQueries({ queryKey: cartQueryKey(userId) });
    },
  });

  const buyNow = (selectedAddressId?: string) => {
    if (!product || buyingRef.current) return;
    if (authStatus !== 'authenticated' || session?.error) {
      router.push(
        `/login?callbackUrl=${encodeURIComponent(`/products/${product.id}`)}`,
      );
      return;
    }
    buyingRef.current = true;
    purchase.mutate({ productId: product.id, selectedAddressId });
  };

  return {
    alreadyInCart,
    isBuyingNow: purchase.isPending,
    isPending: addCartItem.isPending,
    handleAddToCart,
    handleBuyNow: () => buyNow(),
    addressModalOpen,
    setAddressModalOpen,
    savedAddresses,
    preferredAddressId: preferredAddress?.id ?? '',
    buyWithAddress: buyNow,
  };
}
