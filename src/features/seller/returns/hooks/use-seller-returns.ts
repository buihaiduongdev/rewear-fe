'use client';

import { useState } from 'react';

import { parseAsStringLiteral, useQueryState } from 'nuqs';

import {
  attachDisputeEvidence,
  type DisputeCaseView,
  openDisputeEvidenceDownload,
} from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  disputeControllerCaseDetail,
  disputeControllerConfirmReturnReceipt,
  disputeControllerReply,
  disputeControllerShop,
  disputeControllerSubmitAppeal,
} from '@/shared/api/generated/disputes/disputes';
import { useMutation, useQuery } from '@tanstack/react-query';

const RETURN_FILTER_TABS = ['ALL', 'OPEN', 'CLOSED'] as const;

export function useSellerReturns({
  shopId,
  enabled,
}: {
  shopId: string;
  enabled: boolean;
}) {
  const [filter, setFilter] = useQueryState(
    'returnFilter',
    parseAsStringLiteral(RETURN_FILTER_TABS).withDefault('ALL'),
  );
  const [selectedCase, setSelectedCase] = useState<DisputeCaseView | null>(
    null,
  );
  const [replyText, setReplyText] = useState('');
  const [replyFiles, setReplyFiles] = useState<File[]>([]);
  const [appealReason, setAppealReason] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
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
  const filteredCases = cases.filter((c) =>
    filter === 'ALL' ? true : c.state === filter,
  );

  const replyMutation = useMutation({
    mutationFn: async (input: {
      orderId: string;
      issueId: string;
      text: string;
      files: File[];
    }) => {
      const evidenceIds: string[] = [];
      for (const file of input.files) {
        const uploaded = await attachDisputeEvidence(input.orderId, file, [
          'PACKING',
        ]);
        evidenceIds.push(uploaded.id);
      }
      return disputeControllerReply(input.issueId, {
        text: input.text.trim(),
        evidenceIds,
      });
    },
    onSuccess: async () => {
      setReplyText('');
      setReplyFiles([]);
      setActionError('');
      setActionSuccess('Your response has been submitted.');
      await Promise.all([listQuery.refetch(), detailQuery.refetch()]);
    },
    onError: (err) => {
      setActionSuccess('');
      setActionError(getApiErrorMessage(err));
    },
  });

  const confirmReceiptMutation = useMutation({
    mutationFn: (returnId: string) =>
      disputeControllerConfirmReturnReceipt(returnId),
    onSuccess: async () => {
      setActionError('');
      setActionSuccess('Return receipt confirmed.');
      await Promise.all([listQuery.refetch(), detailQuery.refetch()]);
    },
    onError: (err) => {
      setActionSuccess('');
      setActionError(getApiErrorMessage(err));
    },
  });

  const appealMutation = useMutation({
    mutationFn: (input: { decisionId: string; reason: string }) =>
      disputeControllerSubmitAppeal(input.decisionId, {
        reason: input.reason.trim(),
        evidenceIds: [],
      }),
    onSuccess: async () => {
      setAppealReason('');
      setActionError('');
      setActionSuccess('Reconsideration appeal submitted.');
      await Promise.all([listQuery.refetch(), detailQuery.refetch()]);
    },
    onError: (err) => {
      setActionSuccess('');
      setActionError(getApiErrorMessage(err));
    },
  });

  const handleDownload = (evidenceId: string) => {
    setActionError('');
    void openDisputeEvidenceDownload(evidenceId, false).catch((err) => {
      setActionError(getApiErrorMessage(err));
    });
  };

  const selectCase = (item: DisputeCaseView) => {
    setSelectedCase(item);
    setActionError('');
    setActionSuccess('');
  };

  const submitReply = (orderId: string, issueId: string) => {
    if (!replyText.trim()) return;
    replyMutation.mutate({
      orderId,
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
    setFilter,
    selectedCase,
    selectCase,
    cases,
    filteredCases,
    isListPending: listQuery.isPending,
    isListError: listQuery.isError,
    refetchList: () => void listQuery.refetch(),
    detail: detailQuery.data?.data,
    isDetailPending: detailQuery.isPending,
    isDetailError: detailQuery.isError,
    refetchDetail: () => void detailQuery.refetch(),
    replyText,
    setReplyText,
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
    actionError,
    actionSuccess,
    renderedAt,
    handleDownload,
  };
}
