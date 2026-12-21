'use client';

import { useState } from 'react';

import {
  type DisputeDecisionView,
  type DisputeIssueView,
  getDisputeEvidenceUrl,
  type ReturnView,
} from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  disputeControllerDetail,
  disputeControllerHandoverReturn,
  disputeControllerReply,
  disputeControllerWithdraw,
} from '@/shared/api/generated/disputes/disputes';
import { uploadPrivateMedia } from '@/shared/api/private-media';
import { usePrivateImageLightbox } from '@/shared/hooks/use-private-image-lightbox';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

export function useBuyerDisputePanel({
  orderId,
  enabled,
  active,
  onUpdated,
}: {
  orderId: string;
  enabled: boolean;
  active: boolean;
  onUpdated?: () => Promise<unknown>;
}) {
  const queryClient = useQueryClient();
  const [appealTarget, setAppealTarget] = useState<DisputeDecisionView | null>(
    null,
  );
  const [labelTarget, setLabelTarget] = useState<ReturnView | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<DisputeIssueView | null>(
    null,
  );
  const [withdrawReason, setWithdrawReason] = useState('');
  const [replyIssueId, setReplyIssueId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyFiles, setReplyFiles] = useState<File[]>([]);
  const [replyError, setReplyError] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [renderedAt] = useState(() => Date.now());

  const disputeQuery = useQuery({
    queryKey: ['buyer-order-dispute', orderId],
    queryFn: () => disputeControllerDetail(orderId),
    enabled: enabled && Boolean(orderId),
    retry: false,
    meta: { skipErrorToast: true },
  });

  const refreshDispute = async () => {
    await Promise.all([
      disputeQuery.refetch(),
      queryClient.invalidateQueries({ queryKey: ['buyer-orders'] }),
      onUpdated?.(),
    ]);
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
      setReplyError('');
      await refreshDispute();
    },
    onError: (err) => setReplyError(getApiErrorMessage(err)),
  });

  const handoverMutation = useMutation({
    mutationFn: (returnId: string) => disputeControllerHandoverReturn(returnId),
    onSuccess: () => refreshDispute(),
  });

  const withdrawMutation = useMutation({
    mutationFn: (input: { issueId: string; reason: string }) =>
      disputeControllerWithdraw(
        input.issueId,
        input.reason.trim() ? { reason: input.reason.trim() } : {},
      ),
    onSuccess: async () => {
      setWithdrawTarget(null);
      setWithdrawReason('');
      await refreshDispute();
    },
  });

  const evidencePreview = usePrivateImageLightbox(
    (mediaId) => getDisputeEvidenceUrl(orderId, mediaId, false),
    (err) => setDownloadError(getApiErrorMessage(err)),
  );

  const handleDownload = (evidenceId: string) => {
    setDownloadError('');
    evidencePreview.mutate(evidenceId);
  };

  const submitReply = (issueId: string) => {
    if (!replyText.trim()) return;
    setReplyError('');
    replyMutation.mutate({ issueId, text: replyText, files: replyFiles });
  };

  const detail = disputeQuery.data?.data;
  const noCase =
    isAxiosError(disputeQuery.error) &&
    disputeQuery.error.response?.status === 404;
  const isHidden = !active && !detail && (!disputeQuery.isError || noCase);

  return {
    detail,
    isHidden,
    isPending: disputeQuery.isPending,
    isError: disputeQuery.isError,
    retryDispute: () => void disputeQuery.refetch(),
    refreshDispute,
    appealTarget,
    setAppealTarget,
    labelTarget,
    setLabelTarget,
    withdrawTarget,
    setWithdrawTarget,
    withdrawReason,
    setWithdrawReason,
    withdrawPending: withdrawMutation.isPending,
    withdrawError: withdrawMutation.error
      ? getApiErrorMessage(withdrawMutation.error)
      : '',
    confirmWithdraw: () => {
      if (!withdrawTarget) return;
      withdrawMutation.mutate({
        issueId: withdrawTarget.id,
        reason: withdrawReason,
      });
    },
    replyIssueId,
    setReplyIssueId,
    replyText,
    setReplyText,
    replyFiles,
    setReplyFiles,
    replyError,
    replyPending: replyMutation.isPending,
    handoverPending: handoverMutation.isPending,
    handoverError: handoverMutation.error,
    handoverReturn: (returnId: string) => handoverMutation.mutate(returnId),
    downloadError,
    renderedAt,
    evidencePreviewUrl: evidencePreview.data,
    closeEvidencePreview: () => evidencePreview.reset(),
    handleDownload,
    submitReply,
  };
}
