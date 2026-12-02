'use client';

import {
  pickupLocationControllerConnect,
  pickupLocationControllerDisconnect,
  pickupLocationControllerGhnShop,
} from '@/shared/api/generated/pickup-locations/pickup-locations';
import { useMutation } from '@tanstack/react-query';

export function useGhnConnection(shopId: string) {
  const options = { headers: { 'X-Shop-Id': shopId } };
  const shopDetails = useMutation({
    mutationFn: () => pickupLocationControllerGhnShop(shopId, options),
    retry: false,
    meta: { skipErrorToast: true, skipSuccessToast: true },
  });
  const disconnect = useMutation({
    mutationFn: () => pickupLocationControllerDisconnect(shopId, options),
    retry: false,
    meta: { skipErrorToast: true, skipSuccessToast: true },
  });

  const connect = () =>
    pickupLocationControllerConnect(
      shopId,
      {},
      {
        headers: { 'Content-Type': 'application/json', 'X-Shop-Id': shopId },
      },
    );

  return { shopDetails, disconnect, connect };
}
