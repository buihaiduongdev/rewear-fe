'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';

import { useSearchParams } from 'next/navigation';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  shipmentControllerSimulateBook,
  shipmentControllerWebhook,
} from '@/shared/api/generated/shipments/shipments';
import { orvalRequest } from '@/shared/api/orval-request';
import { useToastStore } from '@/shared/stores/toast.store';
import { formatPrice } from '@/shared/utils/product';
import { useMutation } from '@tanstack/react-query';

export const SAMPLE_POD_PHOTO_URL =
  'https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg';

const LOG_STORAGE_KEY = 'rewear-demo-shipper-logs';
const LOG_CHANGE_EVENT = 'rewear-demo-shipper-logs-change';
const EMPTY_LOGS: ShipperLogEntry[] = [];

export const SHIPPER_STATUS_ACTIONS = [
  { status: 'picked', label: '1. Picked up' },
  { status: 'delivering', label: '2. Delivering' },
  { status: 'delivered', label: '3. Delivered' },
  { status: 'returned', label: 'Returned to shop' },
] as const;

export interface ShipperLogEntry {
  id: string;
  orderCode: string;
  status: string;
  synced: boolean;
  at: string;
}

let cachedRawLogs: string | null = null;
let cachedParsedLogs: ShipperLogEntry[] = EMPTY_LOGS;

function readLogsSnapshot(): ShipperLogEntry[] {
  if (typeof window === 'undefined') return EMPTY_LOGS;
  try {
    const raw = window.localStorage.getItem(LOG_STORAGE_KEY);
    if (raw === cachedRawLogs) return cachedParsedLogs;
    cachedRawLogs = raw;
    cachedParsedLogs = raw
      ? (JSON.parse(raw) as ShipperLogEntry[])
      : EMPTY_LOGS;
    return cachedParsedLogs;
  } catch {
    return EMPTY_LOGS;
  }
}

function writeLogs(next: ShipperLogEntry[]) {
  if (typeof window === 'undefined') return;
  try {
    const raw = JSON.stringify(next.slice(0, 50));
    cachedRawLogs = raw;
    cachedParsedLogs = next.slice(0, 50);
    window.localStorage.setItem(LOG_STORAGE_KEY, raw);
    window.dispatchEvent(new Event(LOG_CHANGE_EVENT));
  } catch {
    // ignore storage quota errors in demo mode
  }
}

function subscribeLogs(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener(LOG_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(LOG_CHANGE_EVENT, callback);
  };
}

export function useDemoShipper() {
  const searchParams = useSearchParams();
  const [rwOrderCode, setRwOrderCode] = useState(
    () => searchParams.get('rw') ?? '',
  );
  const [orderCode, setOrderCode] = useState(
    () => searchParams.get('code') ?? '',
  );
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [logQuery, setLogQuery] = useState('');
  const [appliedLogQuery, setAppliedLogQuery] = useState('');

  const allLogs = useSyncExternalStore(
    subscribeLogs,
    readLogsSnapshot,
    () => EMPTY_LOGS,
  );

  const logs = useMemo(() => {
    const term = appliedLogQuery.trim().toLowerCase();
    if (!term) return allLogs;
    return allLogs.filter(
      (entry) =>
        entry.orderCode.toLowerCase().includes(term) ||
        entry.status.toLowerCase().includes(term),
    );
  }, [allLogs, appliedLogQuery]);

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
        (
          res as unknown as
            { data?: { synced?: boolean }; synced?: boolean } | undefined
        )?.data?.synced ??
        (res as unknown as { synced?: boolean } | undefined)?.synced ??
        true,
      );
      const nextEntry: ShipperLogEntry = {
        id: `${Date.now()}-${vars.status}`,
        orderCode: vars.code.trim(),
        status: vars.status,
        synced,
        at: new Date().toLocaleTimeString('en-GB'),
      };
      writeLogs([nextEntry, ...readLogsSnapshot()]);
    },
  });

  const simulateBookMutation = useMutation({
    mutationFn: (code: string) =>
      shipmentControllerSimulateBook({ orderCode: code.trim() }),
    onSuccess: (res) => {
      const { trackingCode, alreadyBooked } = res.data;
      setOrderCode(trackingCode);
      useToastStore.getState().addToast({
        type: 'success',
        title: alreadyBooked
          ? `Order already booked (${trackingCode})`
          : `Simulated booking created (${trackingCode})`,
        description: 'Tracking code filled below. Ready to trigger webhooks.',
      });
    },
  });

  const simulateSettleMutation = useMutation({
    mutationFn: (code: string) =>
      orvalRequest<{
        data: {
          orderCode: string;
          settledAmount: number;
          alreadySettled: boolean;
        };
      }>({
        url: '/api/shipments/ghn/simulate-settle',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        data: { orderCode: code.trim() },
      }),
    onSuccess: (res) => {
      const { orderCode: code, settledAmount, alreadySettled } = res.data;
      useToastStore.getState().addToast({
        type: 'success',
        title: alreadySettled
          ? `${code} is already settled (${formatPrice(settledAmount)})`
          : `${code} fast-forwarded +72h & settled (${formatPrice(settledAmount)})`,
        description: 'Funds are now available in Seller Funds.',
      });
    },
  });

  const simulateBook = () => {
    if (!rwOrderCode.trim()) return;
    simulateBookMutation.mutate(rwOrderCode);
  };

  const simulateSettle = () => {
    if (!rwOrderCode.trim()) return;
    simulateSettleMutation.mutate(rwOrderCode);
  };

  const triggerStatus = (status: string) => {
    if (!orderCode.trim()) return;
    const evidence =
      status === 'delivered' && evidenceUrl.trim()
        ? evidenceUrl.trim()
        : undefined;
    mutation.mutate({ code: orderCode, status, evidence });
  };

  const applyLogSearch = () => setAppliedLogQuery(logQuery);
  const clearLogSearch = () => {
    setLogQuery('');
    setAppliedLogQuery('');
  };

  return {
    rwOrderCode,
    setRwOrderCode,
    simulateBook,
    isSimulatingBook: simulateBookMutation.isPending,
    simulateBookError: simulateBookMutation.error
      ? getApiErrorMessage(simulateBookMutation.error)
      : null,
    simulateSettle,
    isSimulatingSettle: simulateSettleMutation.isPending,
    simulateSettleError: simulateSettleMutation.error
      ? getApiErrorMessage(simulateSettleMutation.error)
      : null,
    orderCode,
    setOrderCode,
    evidenceUrl,
    setEvidenceUrl,
    logQuery,
    setLogQuery,
    appliedLogQuery,
    applyLogSearch,
    clearLogSearch,
    logs,
    totalLogCount: allLogs.length,
    triggerStatus,
    isPending: mutation.isPending,
    pendingStatus: mutation.variables?.status ?? null,
    errorMessage: mutation.error ? getApiErrorMessage(mutation.error) : null,
  };
}
