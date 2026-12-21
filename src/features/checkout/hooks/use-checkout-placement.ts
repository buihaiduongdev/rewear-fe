'use client';

import { type RefObject, useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';

import { cartQueryKey } from '@/modules/cart/hooks/use-cart';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { checkoutControllerSelectCoins } from '@/shared/api/generated/checkout/checkout';
import { walletControllerPay } from '@/shared/api/generated/wallet/wallet';
import { codControllerPlace } from '@/shared/api/query-generated/cod/cod';
import { activeCheckoutQueryKey } from '@/shared/utils/checkout-session';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { CheckoutWithCoinsData, PaymentMethodId } from '../types';
import {
  canStartCheckoutPayment,
  canSubmitCheckoutOrder,
  getCheckoutTotals,
  isCheckoutReservationActive,
} from '../utils/checkout-totals';
import {
  getShippingEstimateState,
  type ShippingQuote,
} from '../utils/shipping-estimate-state';
import { useOnlineCheckoutPayment } from './use-online-checkout-payment';

export function useCheckoutPlacement({
  id,
  data,
  quote,
  enabled,
  userId,
  availableWalletBalance,
  availableCoinBalance,
  addressPending,
  cancelPending,
  checkPaymentId,
  placementRef,
  setPaymentError,
  refresh,
}: {
  id: string;
  data?: CheckoutWithCoinsData;
  quote?: ShippingQuote;
  enabled: boolean;
  userId?: string;
  availableWalletBalance: number;
  availableCoinBalance: number;
  addressPending: boolean;
  cancelPending: boolean;
  checkPaymentId: string | null;
  placementRef: RefObject<boolean>;
  setPaymentError: (message: string) => void;
  refresh: () => Promise<unknown>;
}) {
  const router = useRouter();
  const client = useQueryClient();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('PAYOS');
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [useWallet, setUseWallet] = useState(false);
  const [coinPending, setCoinPending] = useState(false);
  const [placingPayment, setPlacingPayment] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [coinDiscountOverride, setCoinDiscountOverride] = useState<
    number | null
  >(null);

  useEffect(() => {
    if (data?.status !== 'HELD') return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [data?.status]);

  const shippingState = getShippingEstimateState(
    quote,
    data?.status ?? 'EMPTY',
  );
  const totals = getCheckoutTotals(
    data,
    quote,
    shippingState.complete,
    availableCoinBalance,
    availableWalletBalance,
    coinDiscountOverride,
  );
  const { maxApplicableCoins, payableTotal, canCoverWithWallet } = totals;
  const reservationActive = isCheckoutReservationActive(data, now);
  const paymentBusy = placingPayment || coinPending || cancelPending;
  const canCreatePayment = canStartCheckoutPayment(
    enabled,
    reservationActive,
    shippingState.complete,
    payableTotal,
    paymentBusy,
  );

  const online = useOnlineCheckoutPayment({
    userId,
    authenticated: enabled,
    checkoutId: id,
    expectedTotal: payableTotal,
    canCreate: canCreatePayment,
    reservationActive,
    checkPaymentId,
  });
  const { locked, busy } = online;
  const paymentSelectionLocked = [
    locked,
    busy,
    paymentBusy,
    addressPending,
  ].some(Boolean);
  const canChangeAddress = reservationActive && !paymentSelectionLocked;
  const canPlaceOrder = canSubmitCheckoutOrder({
    enabled,
    continuing: locked,
    canStart: canCreatePayment,
    canSubmit: online.canSubmit,
    walletBalanceSufficient: !useWallet || canCoverWithWallet,
    changingCoins: coinPending,
    cancelling: cancelPending,
  });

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
      const response = await checkoutControllerSelectCoins(data.id, {
        requestId: crypto.randomUUID(),
        amount: targetAmount,
      });
      setCoinDiscountOverride(response.data.coinDiscount ?? targetAmount);
      void refresh();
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

  const payment = useMutation({
    mutationFn: async ({
      checkoutId,
      wallet,
    }: {
      checkoutId: string;
      wallet: boolean;
    }) => {
      const amount = payableTotal;
      const input = { expectedTotal: amount };
      if (wallet) await walletControllerPay(checkoutId, input);
      else await codControllerPlace(checkoutId, input);
      return amount;
    },
    meta: { skipSuccessToast: true, skipErrorToast: true },
    onSuccess: (amount, { wallet }) => {
      void client.invalidateQueries({
        queryKey: activeCheckoutQueryKey(userId),
      });
      void client.invalidateQueries({ queryKey: cartQueryKey(userId) });
      if (wallet)
        void client.invalidateQueries({
          queryKey: ['/api/wallet/mine', userId],
        });
      void client.invalidateQueries({ queryKey: ['/api/orders/mine'] });
      const method = wallet ? 'WALLET' : 'COD';
      router.replace(`/payment-result?method=${method}&amount=${amount}`);
    },
    onError: (error) => setPaymentError(getApiErrorMessage(error)),
    onSettled: () => {
      placementRef.current = false;
      setPlacingPayment(false);
    },
  });

  const handlePlaceOrder = async () => {
    if (!data || !canPlaceOrder || placementRef.current) return;
    placementRef.current = true;
    setPaymentError('');
    if (online.locked || (!useWallet && paymentMethod !== 'COD')) {
      try {
        await online.submit('PAYOS');
      } finally {
        placementRef.current = false;
      }
      return;
    }
    setPlacingPayment(true);
    payment.mutate({ checkoutId: data.id, wallet: useWallet });
  };

  return {
    ...totals,
    online,
    shippingState,
    paymentMethod,
    setPaymentMethod: (method: PaymentMethodId) => {
      if (!paymentSelectionLocked && !placementRef.current)
        setPaymentMethod(method);
    },
    paymentModalOpen,
    setPaymentModalOpen: (open: boolean) => {
      if (!paymentSelectionLocked) setPaymentModalOpen(open);
    },
    useWallet,
    handleToggleWallet,
    handleToggleCoins,
    coinPending,
    canPlaceOrder,
    placingPayment: placingPayment || online.busy,
    paymentSelectionLocked,
    handlePlaceOrder,
    canChangeAddress,
  };
}
