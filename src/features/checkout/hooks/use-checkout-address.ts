'use client';

import { type RefObject, useRef, useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { checkoutControllerChangeAddress } from '@/shared/api/generated/checkout/checkout';
import type {
  UserAddressControllerCreate201Data,
  UserAddressControllerFindAll200,
} from '@/shared/api/models';
import { useQueryClient } from '@tanstack/react-query';

import type { ShippingQuote } from '../utils/shipping-estimate-state';

export function useCheckoutAddress({
  id,
  userId,
  addressList,
  checkoutQueryKey,
  placementRef,
  setPaymentError,
}: {
  id: string;
  userId?: string;
  addressList?: UserAddressControllerFindAll200['data'];
  checkoutQueryKey: readonly unknown[];
  placementRef: RefObject<boolean>;
  setPaymentError: (message: string) => void;
}) {
  const client = useQueryClient();
  const [lastQuote, setLastQuote] = useState<{
    checkoutId: string;
    data: ShippingQuote;
  }>();
  const [addressPending, setAddressPending] = useState(false);
  const [quoteRevision, setQuoteRevision] = useState(0);
  const currentQuoteRevision = useRef(0);
  const quote =
    !addressPending && lastQuote?.checkoutId === id
      ? lastQuote.data
      : undefined;
  const [addressId, setAddressId] = useState('');
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const handleAddressCreated = (
    address: UserAddressControllerCreate201Data,
  ) => {
    client.setQueryData<UserAddressControllerFindAll200>(
      ['/api/user-addresses', userId],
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
      queryKey: ['/api/user-addresses', userId],
    });
  };

  const selectedAddressObj =
    addressList?.find((a) => a.id === addressId) ||
    addressList?.find((a) => a.isDefault) ||
    addressList?.[0];

  const selectedAddress = selectedAddressObj?.id || '';
  const handleAddressSelect = async (
    nextAddressId: string,
    canChangeAddress: boolean,
  ) => {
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
      const response = await checkoutControllerChangeAddress(id, {
        addressId: nextAddressId,
      });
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

  const handleQuote = (quoteData: ShippingQuote) => {
    if (id && quoteRevision === currentQuoteRevision.current) {
      setLastQuote({ checkoutId: id, data: quoteData });
    }
  };

  return {
    quote,
    quoteRevision,
    addressPending,
    selectedAddress,
    selectedAddressObj,
    setAddressId,
    addressModalOpen,
    setAddressModalOpen,
    handleAddressCreated,
    handleAddressSelect,
    handleQuote,
  };
}
