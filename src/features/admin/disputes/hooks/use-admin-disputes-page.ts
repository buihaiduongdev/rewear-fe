'use client';

import { useState } from 'react';

import {
  DISPUTE_QUEUE_FILTERS,
  type DisputeCaseView,
  type DisputeIssueView,
  type DisputeQueueFilter,
  getDisputeEvidenceUrl,
  matchesDisputeQueueFilter,
  type ReturnView,
} from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  disputeControllerAdminDetail,
  disputeControllerAdminList,
  disputeControllerExecuteRefund,
} from '@/shared/api/generated/disputes/disputes';
import { shopControllerFindOne } from '@/shared/api/generated/shops/shops';
import { usePrivateImageLightbox } from '@/shared/hooks/use-private-image-lightbox';
import { useToastStore } from '@/shared/stores/toast.store';
import { useMutation, useQuery } from '@tanstack/react-query';
import { parseAsStringLiteral, useQueryState } from 'nuqs';

import type { DisputeRulingTarget } from './use-dispute-decision-dialog';

export type { DisputeQueueFilter };

export function useAdminDisputesPage() {
  const [filter, setFilter] = useQueryState(
    'filter',
    parseAsStringLiteral(DISPUTE_QUEUE_FILTERS).withDefault('ALL'),
  );
  const [search, setSearch] = useState('');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [rulingTarget, setRulingTarget] = useState<DisputeRulingTarget | null>(
    null,
  );
  const [extendTarget, setExtendTarget] = useState<DisputeIssueView | null>(
    null,
  );
  const [labelTarget, setLabelTarget] = useState<ReturnView | null>(null);
  const [feedbackError, setFeedbackError] = useState('');
  const [renderedAt] = useState(() => Date.now());

  const queueQuery = useQuery({
    queryKey: ['admin-disputes'],
    queryFn: () => disputeControllerAdminList({ offset: 0 }),
    retry: false,
    refetchOnWindowFocus: 'always',
  });

  const detailQuery = useQuery({
    queryKey: ['admin-dispute-detail', selectedCaseId],
    queryFn: () => disputeControllerAdminDetail(selectedCaseId!),
    enabled: Boolean(selectedCaseId),
    retry: false,
    refetchOnWindowFocus: 'always',
  });

  const cases = (queueQuery.data?.data ?? []) as unknown as DisputeCaseView[];
  const normalizedSearch = search.trim().toLowerCase();
  const filteredCases = cases.filter((item) => {
    if (!matchesDisputeQueueFilter(item, filter, renderedAt)) return false;
    if (!normalizedSearch) return true;
    const orderCode = (item.orderCode ?? '').toLowerCase();
    const issueText = item.issues
      .map(
        (issue) =>
          `${issue.productTitle ?? ''} ${issue.kind} ${issue.description}`,
      )
      .join(' ')
      .toLowerCase();
    return (
      item.id.toLowerCase().includes(normalizedSearch) ||
      item.orderId.toLowerCase().includes(normalizedSearch) ||
      orderCode.includes(normalizedSearch) ||
      issueText.includes(normalizedSearch)
    );
  });

  const refreshAll = async (message?: string) => {
    setFeedbackError('');
    if (message) {
      useToastStore.getState().addToast({ type: 'success', title: message });
    }
    await Promise.all([
      queueQuery.refetch(),
      ...(selectedCaseId ? [detailQuery.refetch()] : []),
    ]);
  };

  const refundMutation = useMutation({
    mutationFn: (decisionId: string) =>
      disputeControllerExecuteRefund(decisionId),
    meta: { skipSuccessToast: true, skipErrorToast: true },
    onMutate: () => {
      setFeedbackError('');
    },
    onSuccess: async ({ data: credit }) => {
      await refreshAll(credit ? 'Refund execution recorded.' : undefined);
      if (!credit)
        setFeedbackError(
          'No refund was issued. Check the return and funding status.',
        );
    },
    onError: (err) => setFeedbackError(getApiErrorMessage(err)),
  });

  function handleFilterChange(nextFilter: DisputeQueueFilter) {
    setFilter(nextFilter);
    void refreshAll();
  }

  function handleSelectCase(caseId: string | null) {
    setSelectedCaseId(caseId);
    setFeedbackError('');
  }

  const evidencePreview = usePrivateImageLightbox(
    (mediaId) =>
      getDisputeEvidenceUrl(
        detailQuery.data?.data?.orderId ?? '',
        mediaId,
        true,
      ),
    (err) => setFeedbackError(getApiErrorMessage(err)),
  );

  function handleDownload(evidenceId: string) {
    setFeedbackError('');
    evidencePreview.mutate(evidenceId);
  }

  async function handleRulingDone() {
    const label =
      rulingTarget?.mode === 'APPEAL'
        ? 'Appeal decision recorded.'
        : 'Dispute decision recorded.';
    setRulingTarget(null);
    await refreshAll(label);
  }

  async function handleExtendDone() {
    setExtendTarget(null);
    await refreshAll('Review SLA extended to 5 business days.');
  }

  async function handleLabelDone() {
    setLabelTarget(null);
    await refreshAll('Return waybill issued.');
  }

  const detail = detailQuery.data?.data ?? null;
  const shopQuery = useQuery({
    queryKey: ['admin-dispute-shop', detail?.shopId],
    queryFn: () => shopControllerFindOne(detail!.shopId),
    enabled: Boolean(detail?.shopId),
    retry: false,
    staleTime: 5 * 60 * 1000,
    meta: { skipErrorToast: true },
  });
  const selectedShopName = shopQuery.data?.data?.name ?? null;

  return {
    filter,
    search,
    setSearch,
    selectedCaseId,
    selectedShopName,
    rulingTarget,
    setRulingTarget,
    extendTarget,
    setExtendTarget,
    labelTarget,
    setLabelTarget,
    feedbackError,
    renderedAt,
    queueQuery,
    detailQuery,
    filteredCases,
    refundMutation,
    detail,
    handleFilterChange,
    handleSelectCase,
    evidencePreviewUrl: evidencePreview.data,
    closeEvidencePreview: () => evidencePreview.reset(),
    handleDownload,
    handleRulingDone,
    handleExtendDone,
    handleLabelDone,
  };
}
