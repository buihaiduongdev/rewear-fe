'use client';

import { useCart } from '@/modules/cart/hooks/use-cart';
import { coinControllerBalance } from '@/shared/api/generated/coins/coins';
import { useCheckoutControllerFind } from '@/shared/api/query-generated/checkout/checkout';
import { useUserAddressControllerFindAll } from '@/shared/api/query-generated/user-addresses/user-addresses';
import { useWalletControllerMine } from '@/shared/api/query-generated/wallet/wallet';
import { useQuery } from '@tanstack/react-query';

import type { CheckoutWithCoinsData } from '../types';

type WalletBalanceShape = {
  balance?: number;
};

export function useCheckoutQueries(
  id: string,
  userId: string | undefined,
  enabled: boolean,
) {
  const cart = useCart();

  const addresses = useUserAddressControllerFindAll({
    query: {
      enabled,
      queryKey: ['/api/user-addresses', userId],
    },
  });

  const checkoutEnabled = enabled && Boolean(id);
  const checkoutQueryKey = ['/api/checkouts', id, userId];
  const checkout = useCheckoutControllerFind(id, {
    query: {
      enabled: checkoutEnabled,
      queryKey: checkoutQueryKey,
      refetchInterval: 5000,
      retry: false,
    },
  });

  const walletQuery = useWalletControllerMine(
    { limit: 1, offset: 0 },
    {
      query: {
        enabled: checkoutEnabled,
        queryKey: ['/api/wallet/mine', userId],
        retry: false,
      },
    },
  );

  const coinsQuery = useQuery({
    queryKey: ['/api/coins/balance', userId],
    queryFn: () => coinControllerBalance(),
    enabled: checkoutEnabled,
    retry: false,
  });

  const availableItems =
    cart.data?.data.groups
      .flatMap((g) => g.items)
      .filter((i) => i.availability === 'AVAILABLE' && i.product) ?? [];

  const data = checkout.data?.data as CheckoutWithCoinsData | undefined;
  const availableWalletBalance =
    (walletQuery.data?.data as WalletBalanceShape | undefined)?.balance ?? 0;
  const availableCoinBalance = coinsQuery.data?.data.balance ?? 0;
  return {
    addresses,
    checkout,
    checkoutQueryKey,
    data,
    availableItems,
    availableWalletBalance,
    availableCoinBalance,
    error: checkout.error || (!id && (cart.error || addresses.error)),
  };
}
