'use client';

import { useMemo, useRef, useState } from 'react';

import { parseAsStringLiteral, useQueryState } from 'nuqs';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  shopFinanceControllerAdminViewPayouts,
  shopFinanceControllerGetPayoutReceipt,
  shopFinanceControllerStartPayout,
} from '@/shared/api/generated/shop-finance/shop-finance';
import type { ShopFinanceControllerAdminViewPayouts200DataPayoutsItem as AdminShopPayout } from '@/shared/api/models';
import { useToastStore } from '@/shared/stores/toast.store';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

import {
  filterAdminPayouts,
  type StatusFilter,
} from '../utils/admin-payouts.util';

const PAYOUT_STATUS_FILTERS = [
  'ALL',
  'PENDING',
  'PROCESSING',
  'SUCCEEDED',
  'CLOSED',
] as const satisfies readonly StatusFilter[];

export function useAdminPayoutsPage() {
  const { data: session, status } = useSession();
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const isAuthenticated = status === 'authenticated' && !session?.error;
  const isAdmin = isAuthenticated && session?.user?.role === 'ADMIN';

  const [filter, setFilter] = useQueryState(
    'filter',
    parseAsStringLiteral(PAYOUT_STATUS_FILTERS).withDefault('ALL'),
  );
  const [transferTarget, setTransferTarget] = useState<AdminShopPayout | null>(
    null,
  );
  const [rejectTarget, setRejectTarget] = useState<AdminShopPayout | null>(
    null,
  );
  const [failTarget, setFailTarget] = useState<AdminShopPayout | null>(null);
  const [previewPayout, setPreviewPayout] = useState<AdminShopPayout | null>(
    null,
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const activePreviewIdRef = useRef<string | null>(null);

  const receiptMutation = useMutation({
    mutationFn: (payout: AdminShopPayout) =>
      shopFinanceControllerGetPayoutReceipt(payout.id),
    meta: { skipErrorToast: true, skipSuccessToast: true },
    onSuccess: (res, payout) => {
      if (activePreviewIdRef.current !== payout.id) return;
      setPreviewUrl(res.data.url);
    },
    onError: (err, payout) => {
      if (activePreviewIdRef.current !== payout.id) return;
      if (!payout.transferEvidenceUrl) {
        setPreviewError(getApiErrorMessage(err));
      }
    },
  });

  const payoutsQuery = useQuery({
    queryKey: ['admin-shop-payouts'],
    queryFn: () => shopFinanceControllerAdminViewPayouts(),
    enabled: isAdmin,
  });

  const refreshPayouts = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-shop-payouts'] });
  };

  const startMutation = useMutation({
    mutationFn: (payoutId: string) =>
      shopFinanceControllerStartPayout(payoutId, {}),
    onSuccess: () => {
      addToast({
        type: 'success',
        title: 'Payout moved to processing',
        durationMs: 3500,
      });
      refreshPayouts();
    },
    onError: (err) => {
      addToast({
        type: 'error',
        title: 'Could not start processing',
        description: getApiErrorMessage(err),
        durationMs: 5000,
      });
    },
  });

  const filteredPayouts = useMemo(
    () => filterAdminPayouts(payoutsQuery.data?.data.payouts ?? [], filter),
    [payoutsQuery.data?.data.payouts, filter],
  );

  const openReceiptPreview = (payout: AdminShopPayout) => {
    activePreviewIdRef.current = payout.id;
    setPreviewPayout(payout);
    setPreviewError(null);
    setPreviewUrl(payout.transferEvidenceUrl ?? null);
    if (!payout.transferEvidenceMediaId) return;
    receiptMutation.mutate(payout);
  };

  const closeReceiptPreview = () => {
    activePreviewIdRef.current = null;
    setPreviewPayout(null);
    setPreviewUrl(null);
    setPreviewError(null);
  };

  const handleTransferSuccess = () => {
    setTransferTarget(null);
    addToast({
      type: 'success',
      title: 'Transfer recorded',
      description: 'Seller payout has been marked as completed.',
      durationMs: 4000,
    });
    refreshPayouts();
  };

  const handleRejectSuccess = () => {
    setRejectTarget(null);
    addToast({
      type: 'info',
      title: 'Payout rejected',
      durationMs: 3500,
    });
    refreshPayouts();
  };

  const handleFailSuccess = () => {
    setFailTarget(null);
    addToast({
      type: 'info',
      title: 'Payout marked as failed',
      durationMs: 3500,
    });
    refreshPayouts();
  };

  return {
    filter,
    setFilter,
    filteredPayouts,
    isPending: payoutsQuery.isPending,
    isError: payoutsQuery.isError,
    retryPayouts: () => void payoutsQuery.refetch(),
    startPayout: (id: string) => startMutation.mutate(id),
    isStarting: startMutation.isPending,
    transferTarget,
    setTransferTarget,
    rejectTarget,
    setRejectTarget,
    failTarget,
    setFailTarget,
    previewPayout,
    previewUrl,
    previewLoading: receiptMutation.isPending,
    previewError,
    openReceiptPreview,
    closeReceiptPreview,
    handleTransferSuccess,
    handleRejectSuccess,
    handleFailSuccess,
  };
}
