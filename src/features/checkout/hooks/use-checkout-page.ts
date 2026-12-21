'use client';

import { useRef, useState } from 'react';

import { useRouter, useSearchParams } from 'next/navigation';

import {
  useCheckoutControllerCancel,
  useCheckoutControllerCreate,
} from '@/shared/api/query-generated/checkout/checkout';
import { useSession } from 'next-auth/react';

import { useCheckoutAddress } from './use-checkout-address';
import { useCheckoutNavigation } from './use-checkout-navigation';
import { useCheckoutPlacement } from './use-checkout-placement';
import { useCheckoutQueries } from './use-checkout-queries';
import { useCheckoutReservation } from './use-checkout-reservation';

export function useCheckoutPage() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get('id') ?? '';
  const { data: session, status } = useSession();
  const userId = session?.user.id;
  const enabled = status === 'authenticated' && !session?.error;
  const {
    addresses,
    checkout,
    checkoutQueryKey,
    data,
    availableItems,
    availableWalletBalance,
    availableCoinBalance,
    error,
  } = useCheckoutQueries(id, userId, enabled);

  const create = useCheckoutControllerCreate({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });
  const cancel = useCheckoutControllerCancel({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const placementRef = useRef(false);
  const [paymentError, setPaymentError] = useState('');

  useCheckoutNavigation(id, data, enabled, userId);
  const address = useCheckoutAddress({
    id,
    userId,
    addressList: addresses.data?.data,
    checkoutQueryKey,
    placementRef,
    setPaymentError,
  });
  const { selectedAddress, quote, addressPending } = address;

  const { online, ...placement } = useCheckoutPlacement({
    id,
    data,
    quote,
    enabled,
    userId,
    availableWalletBalance,
    availableCoinBalance,
    addressPending,
    cancelPending: cancel.isPending,
    checkPaymentId: params.get('checkPayment'),
    placementRef,
    setPaymentError,
    refresh: checkout.refetch,
  });
  const { canChangeAddress } = placement;
  const reservation = useCheckoutReservation({
    data,
    userId,
    selectedAddress,
    availableItems,
    paymentSelectionLocked: placement.paymentSelectionLocked,
    placementRef,
    cancel,
    create,
    refresh: checkout.refetch,
  });

  return {
    router,
    id,
    enabled,
    addresses,
    checkout,
    create,
    cancel,
    ...address,
    ...reservation,
    ...placement,
    availableWalletBalance,
    availableCoinBalance,
    paymentActionLabel: online.actionLabel,
    paymentNotice:
      online.notice ||
      (online.locked
        ? 'Check or continue your existing payment before changing payment method, coins or wallet.'
        : ''),
    paymentError: paymentError || online.error,
    handleAddressSelect: (nextAddressId: string) =>
      address.handleAddressSelect(nextAddressId, canChangeAddress),
    availableItems,
    data,
    error: create.error || cancel.error || error,
  };
}
