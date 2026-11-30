'use client';

import { useEffect, useRef, useState } from 'react';

import { useRouter, useSearchParams } from 'next/navigation';

import { cartQueryKey, useCart } from '@/modules/cart/hooks/use-cart';
import { getApiErrorMessage } from '@/shared/api/api-error';
import type {
  CheckoutControllerQuote200Data,
  UserAddressControllerCreate201Data,
  UserAddressControllerFindAll200,
} from '@/shared/api/models';
import {
  useCheckoutControllerCancel,
  useCheckoutControllerCreate,
  useCheckoutControllerFind,
} from '@/shared/api/query-generated/checkout/checkout';
import { useCodControllerPlace } from '@/shared/api/query-generated/cod/cod';
import { useUserAddressControllerFindAll } from '@/shared/api/query-generated/user-addresses/user-addresses';
import { useWalletControllerMine } from '@/shared/api/query-generated/wallet/wallet';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

import {
  changeCheckoutAddress,
  type CheckoutWithCoinsData,
  confirmWalletCheckout,
  fetchCoinBalance,
  reserveWalletCheckout,
  selectCheckoutCoins,
} from '../api/checkout-payment.api';
import type { PaymentMethodId } from '../types';
import { getShippingEstimateState } from '../utils/shipping-estimate-state';
import { useOnlineCheckoutPayment } from './use-online-checkout-payment';

type WalletBalanceShape = {
  balance?: number;
};

export function useCheckoutPage() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get('id') ?? '';
  const client = useQueryClient();
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const cart = useCart();

  const addresses = useUserAddressControllerFindAll({
    query: {
      enabled,
      queryKey: ['/api/user-addresses', session?.user.id],
    },
  });

  const checkoutQueryKey = ['/api/checkouts', id, session?.user.id];
  const checkout = useCheckoutControllerFind(id, {
    query: {
      enabled: enabled && !!id,
      queryKey: checkoutQueryKey,
      refetchInterval: 5000,
      retry: false,
    },
  });

  const walletQuery = useWalletControllerMine(
    { limit: 1, offset: 0 },
    {
      query: {
        enabled: enabled && !!id,
        queryKey: ['/api/wallet/mine', session?.user.id],
        retry: false,
      },
    },
  );

  const coinsQuery = useQuery({
    queryKey: ['/api/coins/balance', session?.user.id],
    queryFn: () => fetchCoinBalance(),
    enabled: enabled && !!id,
    retry: false,
  });

  const create = useCheckoutControllerCreate({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });
  const cancel = useCheckoutControllerCancel({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });
  const codPlace = useCodControllerPlace({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const [lastQuote, setLastQuote] = useState<{
    checkoutId: string;
    data: CheckoutControllerQuote200Data;
  }>();
  const [addressPending, setAddressPending] = useState(false);
  const [quoteRevision, setQuoteRevision] = useState(0);
  const currentQuoteRevision = useRef(0);
  const quote =
    !addressPending && lastQuote?.checkoutId === id
      ? lastQuote.data
      : undefined;
  const [addressId, setAddressId] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('PAYOS');
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [useWallet, setUseWallet] = useState(false);
  const [coinPending, setCoinPending] = useState(false);
  const [placingPayment, setPlacingPayment] = useState(false);
  const placementRef = useRef(false);
  const [now, setNow] = useState(() => Date.now());
  const [paymentError, setPaymentError] = useState('');
  const [coinDiscountOverride, setCoinDiscountOverride] = useState<
    number | null
  >(null);

  useEffect(() => {
    if (!id && typeof window !== 'undefined') {
      const activeId = sessionStorage.getItem('activeCheckoutId');
      if (activeId) {
        router.replace(`/checkout?id=${activeId}`);
      }
    }
  }, [id, router]);

  const handleAddressCreated = (
    address: UserAddressControllerCreate201Data,
  ) => {
    client.setQueryData<UserAddressControllerFindAll200>(
      ['/api/user-addresses', session?.user.id],
      (previous) => ({
        statusCode: 200,
        message: previous?.message ?? 'Addresses loaded',
        data: [
          ...(previous?.data ?? []).map((a) =>
            address.isDefault ? { ...a, isDefault: false } : a,
          ),
          address,
        ],
      }),
    );
    setAddressId(address.id);
    void client.invalidateQueries({
      queryKey: ['/api/user-addresses', session?.user.id],
    });
  };

  const availableItems =
    cart.data?.data.groups
      .flatMap((g) => g.items)
      .filter((i) => i.availability === 'AVAILABLE' && i.product) ?? [];

  const selectedAddressObj =
    addresses.data?.data.find((a) => a.id === addressId) ||
    addresses.data?.data.find((a) => a.isDefault) ||
    addresses.data?.data[0];

  const selectedAddress = selectedAddressObj?.id || '';
  const data = checkout.data?.data as CheckoutWithCoinsData | undefined;

  useEffect(() => {
    if (data?.status !== 'HELD') return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [data?.status]);

  useEffect(() => {
    if (
      !id &&
      typeof window !== 'undefined' &&
      !(window as unknown as { Cypress?: unknown }).Cypress
    ) {
      const activeId = sessionStorage.getItem('activeCheckoutId');
      if (activeId) {
        router.replace(`/checkout?id=${activeId}`);
      } else {
        router.replace('/cart');
      }
    }
  }, [id, router]);

  useEffect(() => {
    if (
      data?.status &&
      data.status !== 'HELD' &&
      typeof window !== 'undefined'
    ) {
      sessionStorage.removeItem('activeCheckoutId');
    }
  }, [data?.status]);

  useEffect(() => {
    if (
      data?.status === 'CANCELLED' &&
      typeof window !== 'undefined' &&
      !(window as unknown as { Cypress?: unknown }).Cypress
    ) {
      router.replace('/cart');
    }
  }, [data?.status, router]);

  const shippingState = getShippingEstimateState(
    quote,
    data?.status ?? 'EMPTY',
  );

  const walletRaw = walletQuery.data?.data as WalletBalanceShape | undefined;
  const availableWalletBalance = walletRaw?.balance ?? 0;
  const availableCoinBalance = coinsQuery.data?.data.balance ?? 0;

  const subtotal = data?.subtotal ?? 0;
  const maxCoinByPolicy = Math.floor(subtotal / 10);
  const maxApplicableCoins = Math.min(availableCoinBalance, maxCoinByPolicy);
  const coinDiscount = coinDiscountOverride ?? data?.coinDiscount ?? 0;
  const useCoins = coinDiscount > 0;

  const grossTotal =
    shippingState.complete && quote?.grandTotal !== null
      ? quote!.grandTotal
      : subtotal;
  const payableTotal = Math.max(0, grossTotal - coinDiscount);
  const canCoverWithWallet =
    payableTotal > 0 && availableWalletBalance >= payableTotal;

  // A lower balance must not silently change the buyer's chosen payment source.
  const effectiveUseWallet = useWallet;

  const reservationActive =
    data?.status === 'HELD' &&
    !!data.expiresAt &&
    Date.parse(data.expiresAt) > now;
  const canCreatePayment =
    enabled &&
    Boolean(data) &&
    reservationActive &&
    shippingState.complete &&
    Number.isSafeInteger(payableTotal) &&
    payableTotal > 0 &&
    !placingPayment &&
    !coinPending &&
    !cancel.isPending;

  const online = useOnlineCheckoutPayment({
    userId: session?.user.id,
    authenticated: enabled,
    checkoutId: id,
    expectedTotal: payableTotal,
    canCreate: canCreatePayment,
    reservationActive,
    checkPaymentId: params.get('checkPayment'),
  });
  const paymentSelectionLocked =
    online.locked ||
    online.busy ||
    placingPayment ||
    coinPending ||
    addressPending ||
    cancel.isPending;
  const canChangeAddress = reservationActive && !paymentSelectionLocked;
  const canPlaceOrder =
    (online.locked
      ? enabled
      : canCreatePayment && (!useWallet || canCoverWithWallet)) &&
    online.canSubmit &&
    !coinPending &&
    !cancel.isPending;

  const handleToggleCoins = async (nextEnabled: boolean) => {
    if (
      !data ||
      !reservationActive ||
      coinPending ||
      paymentSelectionLocked ||
      placementRef.current
    ) {
      return;
    }
    const targetAmount = nextEnabled ? maxApplicableCoins : 0;
    if (nextEnabled && targetAmount <= 0) return;

    placementRef.current = true;
    setCoinPending(true);
    setPaymentError('');
    try {
      const response = await selectCheckoutCoins(data.id, {
        requestId: crypto.randomUUID(),
        amount: targetAmount,
      });
      setCoinDiscountOverride(response.data.coinDiscount ?? targetAmount);
      void checkout.refetch();
    } catch (cause) {
      setPaymentError(getApiErrorMessage(cause));
    } finally {
      placementRef.current = false;
      setCoinPending(false);
    }
  };

  const handleToggleWallet = (nextEnabled: boolean) => {
    if (paymentSelectionLocked || placementRef.current) return;
    setPaymentError('');
    if (nextEnabled && !canCoverWithWallet) return;
    setUseWallet(nextEnabled);
  };

  const handlePlaceOrder = async () => {
    if (!data || !canPlaceOrder || placementRef.current) return;
    placementRef.current = true;
    if (online.locked || (!effectiveUseWallet && paymentMethod !== 'COD')) {
      try {
        setPaymentError('');
        await online.submit('PAYOS');
      } finally {
        placementRef.current = false;
      }
      return;
    }
    setPlacingPayment(true);
    setPaymentError('');

    try {
      if (effectiveUseWallet) {
        const holdResponse = await reserveWalletCheckout(data.id, {
          expectedTotal: payableTotal,
        });
        await confirmWalletCheckout(holdResponse.data.id);
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('activeCheckoutId');
        }
        void client.invalidateQueries({
          queryKey: cartQueryKey(session?.user.id),
        });
        void client.invalidateQueries({
          queryKey: ['/api/wallet/mine', session?.user.id],
        });
        void client.invalidateQueries({ queryKey: ['/api/orders/mine'] });
        router.push('/orders');
        return;
      }

      if (paymentMethod === 'COD') {
        await codPlace.mutateAsync({
          id: data.id,
          data: { expectedTotal: payableTotal },
        });
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('activeCheckoutId');
        }
        void client.invalidateQueries({
          queryKey: cartQueryKey(session?.user.id),
        });
        void client.invalidateQueries({ queryKey: ['/api/orders/mine'] });
        router.push('/orders');
        return;
      }
    } catch (cause) {
      setPaymentError(getApiErrorMessage(cause));
    } finally {
      placementRef.current = false;
      setPlacingPayment(false);
    }
  };

  const handleCancelAndReturnToCart = () => {
    if (paymentSelectionLocked || placementRef.current) return;
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('activeCheckoutId');
      window.dispatchEvent(new Event('storage'));
    }
    if (data?.id && data.status === 'HELD') {
      placementRef.current = true;
      cancel.mutate(
        { id: data.id },
        {
          onSettled: () => {
            placementRef.current = false;
            void client.invalidateQueries({
              queryKey: cartQueryKey(session?.user.id),
            });
            router.push('/cart');
          },
        },
      );
    } else {
      router.push('/cart');
    }
  };

  const error =
    create.error ||
    cancel.error ||
    checkout.error ||
    (!id && (cart.error || addresses.error));

  const reserve = () => {
    if (!availableItems.length || !selectedAddress) return;
    const productIds = availableItems.map((i) => i.productId).sort();
    const key = `rewear.checkout.request:${session?.user.id}:${selectedAddress}:${productIds.join(',')}`;
    let requestId = sessionStorage.getItem(key);
    if (!requestId) {
      requestId = crypto.randomUUID();
      sessionStorage.setItem(key, requestId);
    }
    create.mutate(
      { data: { requestId, addressId: selectedAddress, productIds } },
      {
        onSuccess: (response) => {
          if (typeof window !== 'undefined') {
            sessionStorage.setItem('activeCheckoutId', response.data.id);
            sessionStorage.removeItem(key);
          }
          void client.invalidateQueries({
            queryKey: cartQueryKey(session?.user.id),
          });
          router.replace(`/checkout?id=${response.data.id}`);
        },
      },
    );
  };

  const handleAddressSelect = async (nextAddressId: string) => {
    if (!id) {
      setAddressId(nextAddressId);
      return;
    }
    if (!canChangeAddress || placementRef.current) return;

    placementRef.current = true;
    setAddressPending(true);
    setPaymentError('');
    setAddressModalOpen(false);
    try {
      const response = await changeCheckoutAddress(id, nextAddressId);
      await client.cancelQueries({ queryKey: checkoutQueryKey, exact: true });
      client.setQueryData(checkoutQueryKey, response);
      currentQuoteRevision.current += 1;
      setLastQuote(undefined);
      setQuoteRevision(currentQuoteRevision.current);
    } catch (cause) {
      setPaymentError(getApiErrorMessage(cause));
    } finally {
      placementRef.current = false;
      setAddressPending(false);
    }
  };

  const handleQuote = (quoteData: CheckoutControllerQuote200Data) => {
    if (id && quoteRevision === currentQuoteRevision.current) {
      setLastQuote({ checkoutId: id, data: quoteData });
    }
  };

  const handleCancelCheckout = () => {
    if (!data || paymentSelectionLocked || placementRef.current) return;
    placementRef.current = true;
    cancel.mutate(
      { id: data.id },
      {
        onSettled: () => {
          placementRef.current = false;
        },
        onSuccess: () => {
          if (typeof window !== 'undefined') {
            sessionStorage.removeItem('activeCheckoutId');
          }
          setCancelOpen(false);
          void checkout.refetch();
          void client.invalidateQueries({
            queryKey: cartQueryKey(session?.user.id),
          });
        },
      },
    );
  };

  return {
    router,
    id,
    enabled,
    addresses,
    checkout,
    create,
    cancel,
    quote,
    setAddressId,
    cancelOpen,
    setCancelOpen,
    addressModalOpen,
    setAddressModalOpen,
    paymentMethod,
    setPaymentMethod: (method: PaymentMethodId) => {
      if (!paymentSelectionLocked && !placementRef.current)
        setPaymentMethod(method);
    },
    paymentModalOpen,
    setPaymentModalOpen: (open: boolean) => {
      if (!paymentSelectionLocked) setPaymentModalOpen(open);
    },
    useWallet: effectiveUseWallet,
    handleToggleWallet,
    availableWalletBalance,
    canCoverWithWallet,
    useCoins,
    handleToggleCoins,
    coinPending,
    availableCoinBalance,
    maxApplicableCoins,
    coinDiscount,
    payableTotal,
    canPlaceOrder,
    placingPayment: placingPayment || online.busy,
    paymentSelectionLocked,
    paymentActionLabel: online.actionLabel,
    paymentNotice:
      online.notice ||
      (online.locked
        ? 'Check or continue your existing payment before changing payment method, coins or wallet.'
        : ''),
    paymentError: paymentError || online.error,
    handlePlaceOrder,
    handleAddressSelect,
    handleAddressCreated,
    addressPending,
    canChangeAddress,
    quoteRevision,
    availableItems,
    selectedAddressObj,
    selectedAddress,
    data,
    handleCancelAndReturnToCart,
    handleCancelCheckout,
    handleQuote,
    shippingState,
    error,
    reserve,
  };
}
