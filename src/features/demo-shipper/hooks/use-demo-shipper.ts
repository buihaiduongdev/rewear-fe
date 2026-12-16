'use client';

import { useState } from 'react';

import { useSearchParams } from 'next/navigation';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { shipmentControllerWebhook } from '@/shared/api/generated/shipments/shipments';
import { useMutation } from '@tanstack/react-query';

export const SAMPLE_POD_PHOTO_URL =
  'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=800&fit=crop&q=80&fm=jpg';

export const SHIPPER_STATUS_ACTIONS = [
  {
    status: 'picked',
    label: '1. Picked up',
    description: 'Shipper picked up parcel (Order: preparing → shipping)',
  },
  {
    status: 'delivering',
    label: '2. Out for delivery',
    description: 'Courier is on the way to buyer',
  },
  {
    status: 'delivered',
    label: '3. Delivered',
    description:
      'Buyer received parcel (Order: shipping → delivered, opens 72h escrow)',
  },
  {
    status: 'returned',
    label: 'Returned to shop',
    description: 'Delivery failed and parcel returned to seller',
  },
] as const;

export interface ShipperLogEntry {
  id: string;
  orderCode: string;
  status: string;
  synced: boolean;
  at: string;
}

export function useDemoShipper() {
  const searchParams = useSearchParams();
  const [orderCode, setOrderCode] = useState(
    () => searchParams.get('code') ?? '',
  );
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [logs, setLogs] = useState<ShipperLogEntry[]>([]);

  const mutation = useMutation({
    mutationFn: ({
      code,
      status,
      evidence,
    }: {
      code: string;
      status: string;
      evidence?: string;
    }) =>
      shipmentControllerWebhook({
        OrderCode: code.trim(),
        Status: status,
        ...(evidence ? { Evidence: evidence } : {}),
      }),
    onSuccess: (res, vars) => {
      const synced = Boolean(
        (res as unknown as { data?: { synced?: boolean }; synced?: boolean } | undefined)
          ?.data?.synced ??
          (res as unknown as { synced?: boolean } | undefined)?.synced ??
          true,
      );
      setLogs((prev) => [
        {
          id: `${Date.now()}-${vars.status}`,
          orderCode: vars.code.trim(),
          status: vars.status,
          synced,
          at: new Date().toLocaleTimeString('en-GB'),
        },
        ...prev,
      ]);
    },
  });

  const triggerStatus = (status: string) => {
    if (!orderCode.trim()) return;
    const evidence =
      status === 'delivered' && evidenceUrl.trim()
        ? evidenceUrl.trim()
        : undefined;
    mutation.mutate({ code: orderCode, status, evidence });
  };

  return {
    orderCode,
    setOrderCode,
    evidenceUrl,
    setEvidenceUrl,
    logs,
    triggerStatus,
    isPending: mutation.isPending,
    pendingStatus: mutation.variables?.status ?? null,
    errorMessage: mutation.error ? getApiErrorMessage(mutation.error) : null,
  };
}
