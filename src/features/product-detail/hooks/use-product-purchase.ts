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
import {
  checkoutControllerFind,
  useCheckoutControllerCreate,
} from '@/shared/api/query-generated/checkout/checkout';
import { useUserAddressControllerFindAll } from '@/shared/api/query-generated/user-addresses/user-addresses';
import { TOAST_DURATION_MS } from '@/shared/constants/toast';
import { useToastStore } from '@/shared/stores/toast.store';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export function useProductPurchase(
  product: ProductControllerFindOne200Data | undefined,
) {
  const router = useRouter();
  const { data: session, status: authStatus } = useSession();
  const addToast = useToastStore((s) => s.addToast);
  const cart = useCart();
  const addCartItem = useAddCartItem();
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const buyingRef = useRef(false);
  const client = useQueryClient();
  const userId = session?.user?.id;
  const addresses = useUserAddressControllerFindAll({
    query: { enabled: false, queryKey: ['/api/user-addresses', userId] },
  });
  const createCheckout = useCheckoutControllerCreate({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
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

  const buyNow = async (selectedAddressId?: string) => {
    if (!product || buyingRef.current) return;
    if (authStatus !== 'authenticated' || session?.error) {
      router.push(
        `/login?callbackUrl=${encodeURIComponent(`/products/${product.id}`)}`,
      );
      return;
    }

    buyingRef.current = true;
    setIsBuyingNow(true);
    try {
      const activeId = sessionStorage.getItem('activeCheckoutId');
      if (activeId) {
        const { data: active } = await checkoutControllerFind(activeId);
        if (
          active.status === 'HELD' &&
          active.expiresAt &&
          Date.parse(active.expiresAt) > Date.now()
        ) {
          const items = active.orders.flatMap((order) => order.items);
          if (items.length === 1 && items[0].productId === product.id) {
            router.push(`/checkout?id=${encodeURIComponent(activeId)}`);
          } else {
            addToast({
              type: 'info',
              title: 'You already have a checkout in progress',
              description:
                'Finish or cancel it before starting another checkout.',
              href: `/checkout?id=${encodeURIComponent(activeId)}`,
              actionLabel: 'Resume checkout',
              durationMs: TOAST_DURATION_MS.DEFAULT,
            });
          }
          return;
        }
      }
      let addressId = selectedAddressId;
      if (!addressId) {
        const { data } = await addresses.refetch({ throwOnError: true });
        const choices = data?.data ?? [];
        addressId = (choices.find((address) => address.isDefault) ?? choices[0])
          ?.id;
        if (!addressId) {
          setAddressModalOpen(true);
          return;
        }
      }
      if (!alreadyInCart)
        await addCartItem.mutateAsync({ productId: product.id, data: {} });
      const key = `rewear.checkout.request:${userId}:${addressId}:${product.id}`;
      const requestId = sessionStorage.getItem(key) ?? crypto.randomUUID();
      sessionStorage.setItem(key, requestId);
      const { data: checkout } = await createCheckout.mutateAsync({
        data: { requestId, addressId, productIds: [product.id] },
      });
      sessionStorage.removeItem(key);
      void client.invalidateQueries({ queryKey: cartQueryKey(userId) });
      if (checkout.status !== 'HELD')
        throw new Error('This item could not be reserved.');
      sessionStorage.setItem('activeCheckoutId', checkout.id);
      window.dispatchEvent(new Event('storage'));
      router.push(`/checkout?id=${encodeURIComponent(checkout.id)}`);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Could not process purchase',
        description: getApiErrorMessage(err),
        durationMs: TOAST_DURATION_MS.DEFAULT,
      });
    } finally {
      buyingRef.current = false;
      setIsBuyingNow(false);
    }
  };

  return {
    alreadyInCart,
    isBuyingNow,
    isPending: addCartItem.isPending,
    handleAddToCart,
    handleBuyNow: () => void buyNow(),
    addressModalOpen,
    setAddressModalOpen,
    savedAddresses,
    preferredAddressId: preferredAddress?.id ?? '',
    buyWithAddress: (addressId: string) => void buyNow(addressId),
  };
}
