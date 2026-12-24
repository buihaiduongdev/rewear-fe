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
import { productControllerFindOne } from '@/shared/api/generated/products/products';
import type {
  CartControllerFindMine200Data,
  CartControllerFindMine200DataGroupsItem,
  CartControllerFindMine200DataGroupsItemItemsItemAvailability,
  ProductControllerFindOne200Data,
} from '@/shared/api/models';
import { useCheckoutControllerCreate } from '@/shared/api/query-generated/checkout/checkout';
import { useUserAddressControllerFindAll } from '@/shared/api/query-generated/user-addresses/user-addresses';
import { useGuestCartStore } from '@/shared/stores/guest-cart.store';
import {
  activeCheckoutQueryKey,
  getCheckoutRequest,
  resumeCheckoutFromConflict,
} from '@/shared/utils/checkout-session';
import { playSound } from '@/shared/utils/sound.util';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

import { useActiveCartCheckout } from './use-active-cart-checkout';

function getGuestItemAvailability(
  product: ProductControllerFindOne200Data,
): CartControllerFindMine200DataGroupsItemItemsItemAvailability {
  if (product.soldAt || product.status === 'SOLD') return 'SOLD';
  if (product.heldUntil && Date.parse(product.heldUntil) > Date.now()) {
    return 'HELD';
  }
  if (product.status !== 'ACTIVE') return 'UNAVAILABLE';
  return 'AVAILABLE';
}

function buildGuestCartData(
  products: ProductControllerFindOne200Data[],
): CartControllerFindMine200Data {
  const groupMap = new Map<string, CartControllerFindMine200DataGroupsItem>();
  let availableItemCount = 0;
  let totalPrice = 0;

  for (const product of products) {
    const hasDetails =
      product.title !== null &&
      product.price !== null &&
      product.condition !== null;
    const availability = hasDetails
      ? getGuestItemAvailability(product)
      : 'UNAVAILABLE';
    if (availability === 'AVAILABLE' && product.price !== null) {
      availableItemCount += 1;
      totalPrice += product.price;
    }

    const shopId = product.shop?.id ?? 'unavailable';
    const existing = groupMap.get(shopId);
    const item = {
      productId: product.id,
      addedAt: new Date().toISOString(),
      availability,
      product:
        hasDetails &&
        product.title !== null &&
        product.price !== null &&
        product.condition !== null
          ? {
              id: product.id,
              title: product.title,
              price: product.price,
              condition: product.condition,
              size: product.size,
              color: product.color,
              coverUrl: product.coverUrl,
            }
          : null,
    };

    if (existing) {
      existing.items.push(item);
    } else {
      groupMap.set(shopId, {
        shop: product.shop
          ? { id: product.shop.id, name: product.shop.name }
          : null,
        items: [item],
      });
    }
  }

  return {
    groups: [...groupMap.values()],
    summary: {
      itemCount: products.length,
      availableItemCount,
      totalPrice,
      currency: 'VND',
    },
  };
}

export function useCartPage() {
  const router = useRouter();
  const cart = useCart();
  const remove = useRemoveCartItem();
  const addToWishlist = useAddToWishlist();
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const userId = session?.user.id;
  const guestProductIds = useGuestCartStore((s) => s.productIds);
  const guestHydrated = useGuestCartStore((s) => s.hydrated);
  const removeGuestItem = useGuestCartStore((s) => s.remove);
  const guestCartQuery = useQuery({
    queryKey: ['guest-cart', guestProductIds],
    enabled: !enabled && status !== 'loading' && guestHydrated && guestProductIds.length > 0,
    queryFn: async () => {
      const results = await Promise.allSettled(
        guestProductIds.map((id) => productControllerFindOne(id)),
      );
      const products = results.flatMap((result) =>
        result.status === 'fulfilled' && result.value.data
          ? [result.value.data]
          : [],
      );
      return buildGuestCartData(products);
    },
    meta: { skipErrorToast: true },
  });

  const emptyGuestData: CartControllerFindMine200Data = {
    groups: [],
    summary: {
      itemCount: 0,
      availableItemCount: 0,
      totalPrice: 0,
      currency: 'VND',
    },
  };

  const data = enabled
    ? cart.data?.data
    : guestProductIds.length === 0
      ? emptyGuestData
      : guestCartQuery.data;

  const activeCart = enabled
    ? cart
    : {
        ...guestCartQuery,
        isPending:
          status === 'loading' ||
          !guestHydrated ||
          (guestProductIds.length > 0 && guestCartQuery.isPending),
      };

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

  const removeItem = (productId: string) => {
    playSound('remove');
    if (!enabled) {
      removeGuestItem(productId);
      return;
    }
    remove.mutate({ productId });
  };

  return {
    cart: activeCart,
    remove,
    removeItem,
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
