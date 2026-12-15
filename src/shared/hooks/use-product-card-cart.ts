'use client';

import type { MouseEvent } from 'react';

import { useRouter } from 'next/navigation';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type { ShopControllerFindMine200 } from '@/shared/api/models';
import {
  getCartControllerFindMineQueryKey,
  useCartControllerAdd,
  useCartControllerFindMine,
} from '@/shared/api/query-generated/cart/cart';
import { TOAST_DURATION_MS } from '@/shared/constants/toast';
import { useToastStore } from '@/shared/stores/toast.store';
import type { Product } from '@/shared/utils/product';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

type AddToCartItem = {
  id: string;
  title?: string | null;
  size?: string | null;
};

export function useAddToCartAction() {
  const router = useRouter();
  const { data: session, status: authStatus } = useSession();
  const addToast = useToastStore((s) => s.addToast);
  const client = useQueryClient();
  const queryKey = [
    ...getCartControllerFindMineQueryKey(),
    session?.user.id ?? 'guest',
  ];

  const addCartItem = useCartControllerAdd({
    mutation: {
      meta: { skipSuccessToast: true, skipErrorToast: true },
      onMutate: () => client.cancelQueries({ queryKey }),
      onSuccess: (response) => client.setQueryData(queryKey, response),
      onSettled: () => client.invalidateQueries({ queryKey }),
    },
  });

  function addItemToCart(item: AddToCartItem) {
    if (authStatus !== 'authenticated' || session?.error) {
      router.push(
        `/login?callbackUrl=${encodeURIComponent(`/products/${item.id}`)}`,
      );
      return;
    }

    addCartItem.mutate(
      { productId: item.id },
      {
        onSuccess: () => {
          addToast({
            type: 'success',
            title: 'Added to cart',
            description: [item.title, item.size].filter(Boolean).join(' · '),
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
  }

  return {
    addItemToCart,
    isPending: addCartItem.isPending,
  };
}

export function useProductCardCart(product: Product) {
  const { data: session } = useSession();
  const userId = session?.user.id;
  const cart = useCartControllerFindMine({
    query: {
      queryKey: [...getCartControllerFindMineQueryKey(), userId ?? 'guest'],
      enabled: false,
      meta: { skipErrorToast: true },
    },
  });
  const memberships = useQuery<ShopControllerFindMine200 | null>({
    queryKey: ['pickup-shop-memberships', userId],
    queryFn: () => null,
    enabled: false,
  });
  const { addItemToCart, isPending } = useAddToCartAction();

  const ownShopId = memberships.data?.data?.shopId;
  const productShopId = product.shopId ?? product.shop?.id;
  const isOwnShop = Boolean(ownShopId && productShopId === ownShopId);
  const canAddToCart =
    product.status === 'ACTIVE' &&
    !product.soldAt &&
    !product.heldUntil &&
    !isOwnShop;

  const isInCart = Boolean(
    cart.data?.data.groups.some((group) =>
      group.items.some((item) => item.productId === product.id),
    ),
  );

  function handleAddToCart(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (!canAddToCart || isInCart || isPending) return;
    addItemToCart(product);
  }

  return {
    canAddToCart,
    isInCart,
    isPending,
    handleAddToCart,
  };
}
