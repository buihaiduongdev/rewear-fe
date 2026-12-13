'use client';

import {
  orderControllerCancelPayosOrder,
  orderControllerCancelWalletOrder,
} from '@/shared/api/generated/orders/orders';
import { codControllerCancel } from '@/shared/api/query-generated/cod/cod';
import { useShipmentControllerBuyerView } from '@/shared/api/query-generated/shipments/shipments';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { type OrderIssueInput, reportOrderIssue } from '../api/order-issue.api';

export function useOrderActions(
  id: string,
  showShipment: boolean,
  refresh: () => Promise<unknown>,
) {
  const client = useQueryClient();
  const refreshAll = async () => {
    await Promise.all([
      refresh(),
      client.invalidateQueries({ queryKey: ['buyer-orders'] }),
    ]);
  };
  const shipment = useShipmentControllerBuyerView(id, {
    query: { enabled: showShipment, retry: false },
  });
  const cancel = useMutation({
    mutationFn: async (paymentMethod: 'COD' | 'WALLET' | 'PAYOS') => {
      if (paymentMethod === 'COD') {
        await codControllerCancel(id, { reason: 'CHANGE_OF_MIND' });
        return;
      }
      if (paymentMethod === 'WALLET') {
        await orderControllerCancelWalletOrder(id, {});
        return;
      }
      await orderControllerCancelPayosOrder(id, {});
    },
    meta: { skipSuccessToast: true, skipErrorToast: true },
    onSuccess: async (_, paymentMethod) => {
      await refreshAll();
      if (paymentMethod !== 'COD') {
        await Promise.all([
          client.invalidateQueries({ queryKey: ['wallet'] }),
          client.invalidateQueries({ queryKey: ['coins'] }),
        ]);
      }
    },
  });
  const reportIssue = useMutation({
    mutationFn: (input: OrderIssueInput) => reportOrderIssue(id, input),
    meta: { skipSuccessToast: true, skipErrorToast: true },
    onSuccess: async () => {
      await Promise.all([
        refreshAll(),
        client.invalidateQueries({ queryKey: ['buyer-order-dispute', id] }),
      ]);
    },
  });
  return { shipment, cancel, reportIssue };
}
