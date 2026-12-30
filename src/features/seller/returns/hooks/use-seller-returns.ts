'use client';

import { useState } from 'react';

import {
  DISPUTE_QUEUE_FILTERS,
  type DisputeCaseView,
  type DisputeQueueFilter,
  getDisputeEvidenceUrl,
  matchesDisputeQueueFilter,
} from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  disputeControllerCaseDetail,
  disputeControllerConfirmReturnReceipt,
  disputeControllerReply,
  disputeControllerSellerAccept,
  disputeControllerShop,
  disputeControllerSubmitAppeal,
} from '@/shared/api/generated/disputes/disputes';
import { uploadPrivateMedia } from '@/shared/api/private-media';
import { usePrivateImageLightbox } from '@/shared/hooks/use-private-image-lightbox';
import { useMutation, useQuery } from '@tanstack/react-query';
import { parseAsStringLiteral, useQueryState } from 'nuqs';

export function useSellerReturns({
  shopId,
  enabled,
}: {
  shopId: string;
  enabled: boolean;
}) {
  const [filter, setFilter] = useQueryState(
    'returnFilter',
    parseAsStringLiteral(DISPUTE_QUEUE_FILTERS).withDefault('ALL'),
  );
  const [selectedCase, setSelectedCase] = useState<DisputeCaseView | null>(
    null,
  );
  const [page, setPage] = useState(1);
  const [limit, setLimitState] = useState(10);
  const [search, setSearchState] = useState('');
  const [replyIssueId, setReplyIssueId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyFiles, setReplyFiles] = useState<File[]>([]);
  const [appealReason, setAppealReason] = useState('');
  const [acceptTargetId, setAcceptTargetId] = useState<string | null>(null);
  const [acceptReason, setAcceptReason] = useState('');
  const [acceptRequireReturn, setAcceptRequireReturn] = useState(false);
  const [actionError, setActionError] = useState('');
  const [renderedAt] = useState(() => Date.now());

  const listQuery = useQuery({
    queryKey: ['seller-shop-disputes', shopId],
    queryFn: () => disputeControllerShop(shopId),
    enabled: enabled && Boolean(shopId),
    retry: false,
  });

  const detailQuery = useQuery({
    queryKey: ['seller-dispute-detail', selectedCase?.id],
    queryFn: () => disputeControllerCaseDetail(selectedCase!.id),
    enabled: enabled && Boolean(selectedCase?.id),
    retry: false,
  });

  const cases = (listQuery.data?.data ?? []) as unknown as DisputeCaseView[];
  const query = search.trim().toLowerCase();
  const filteredCases = cases.filter((c) => {
    if (!matchesDisputeQueueFilter(c, filter, renderedAt)) return false;
    if (!query) return true;
    const haystack = [
      c.orderCode ?? '',
      c.orderId,
      c.id,
      ...c.issues.map((i) => `${i.productTitle ?? ''} ${i.description}`),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });
  const totalPages = Math.max(1, Math.ceil(filteredCases.length / limit));
  const safePage = Math.min(page, totalPages);
  const paginatedCases = filteredCases.slice(
    (safePage - 1) * limit,
    safePage * limit,
  );

  const handleFilterChange = (next: DisputeQueueFilter) => {
    void setFilter(next);
    setPage(1);
  };

  const setSearch = (next: string) => {
    setSearchState(next);
    setPage(1);
  };

  const setLimit = (nextLimit: number) => {
    setLimitState(nextLimit);
    setPage(1);
  };

  const replyMutation = useMutation({
    mutationFn: async (input: {
      issueId: string;
      text: string;
      files: File[];
    }) => {
      const mediaIds: string[] = [];
      for (const file of input.files) {
        mediaIds.push(await uploadPrivateMedia(file));
      }
      return disputeControllerReply(input.issueId, {
        text: input.text.trim(),
        mediaIds,
      });
    },
    onSuccess: async () => {
      setReplyIssueId(null);
      setReplyText('');
      setReplyFiles([]);
      setActionError('');
      await Promise.all([listQuery.refetch(), detailQuery.refetch()]);
    },
    onError: (err) => {
      setActionError(getApiErrorMessage(err));
    },
  });

  const confirmReceiptMutation = useMutation({
    mutationFn: (returnId: string) =>
      disputeControllerConfirmReturnReceipt(returnId),
    onSuccess: async () => {
      setActionError('');
      await Promise.all([listQuery.refetch(), detailQuery.refetch()]);
    },
    onError: (err) => {
      setActionError(getApiErrorMessage(err));
    },
  });

  const appealMutation = useMutation({
    mutationFn: (input: { decisionId: string; reason: string }) =>
      disputeControllerSubmitAppeal(input.decisionId, {
        reason: input.reason.trim(),
        mediaIds: [],
      }),
    onSuccess: async () => {
      setAppealReason('');
      setActionError('');
      await Promise.all([listQuery.refetch(), detailQuery.refetch()]);
    },
    onError: (err) => {
      setActionError(getApiErrorMessage(err));
    },
  });

  const sellerAcceptMutation = useMutation({
    mutationFn: (input: {
      issueId: string;
      reason: string;
      requireReturn: boolean;
    }) =>
      disputeControllerSellerAccept(input.issueId, {
        ...(input.reason.trim() ? { reason: input.reason.trim() } : {}),
        ...(input.requireReturn ? { requireReturn: true } : {}),
      }),
    onSuccess: async () => {
      setAcceptTargetId(null);
      setAcceptReason('');
      setAcceptRequireReturn(false);
      setActionError('');
      await Promise.all([listQuery.refetch(), detailQuery.refetch()]);
    },
    onError: (err) => {
      setActionError(getApiErrorMessage(err));
    },
  });

  const evidencePreview = usePrivateImageLightbox(
    (mediaId) =>
      getDisputeEvidenceUrl(
        detailQuery.data?.data?.orderId ?? selectedCase?.orderId ?? '',
        mediaId,
        false,
      ),
    (err) => setActionError(getApiErrorMessage(err)),
  );

  const handleDownload = (evidenceId: string) => {
    setActionError('');
    evidencePreview.mutate(evidenceId);
  };

  const selectCase = (item: DisputeCaseView | null) => {
    setSelectedCase(item);
    setReplyIssueId(null);
    setActionError('');
  };

  const submitReply = (_orderId: string, issueId: string) => {
    if (!replyText.trim()) return;
    replyMutation.mutate({
      issueId,
      text: replyText,
      files: replyFiles,
    });
  };

  const submitAppeal = (decisionId: string) => {
    if (!appealReason.trim()) return;
    appealMutation.mutate({
      decisionId,
      reason: appealReason,
    });
  };

  return {
    filter,
    setFilter: handleFilterChange,
    selectedCase,
    selectCase,
    cases,
    filteredCases: paginatedCases,
    totalFilteredCount: filteredCases.length,
    page: safePage,
    totalPages,
    limit,
    setPage,
    setLimit,
    search,
    setSearch,
    isListPending: listQuery.isPending,
    isListError: listQuery.isError,
    refetchList: () => void listQuery.refetch(),
    detail: detailQuery.data?.data,
    isDetailPending: detailQuery.isPending,
    isDetailError: detailQuery.isError,
    refetchDetail: () => void detailQuery.refetch(),
    replyIssueId,
    setReplyIssueId,
    replyText,
    setReplyText,
    replyFiles,
    setReplyFiles,
    isReplying: replyMutation.isPending,
    submitReply,
    appealReason,
    setAppealReason,
    isAppealing: appealMutation.isPending,
    submitAppeal,
    isConfirmingReceipt: confirmReceiptMutation.isPending,
    confirmReceipt: (returnId: string) =>
      confirmReceiptMutation.mutate(returnId),
    acceptTargetId,
    setAcceptTargetId,
    acceptReason,
    setAcceptReason,
    acceptRequireReturn,
    setAcceptRequireReturn,
    isAcceptingDispute: sellerAcceptMutation.isPending,
    confirmSellerAccept: () => {
      if (!acceptTargetId) return;
      sellerAcceptMutation.mutate({
        issueId: acceptTargetId,
        reason: acceptReason,
        requireReturn: acceptRequireReturn,
      });
    },
    actionError,
    renderedAt,
    evidencePreviewUrl: evidencePreview.data,
    closeEvidencePreview: () => evidencePreview.reset(),
    handleDownload,
  };
}
