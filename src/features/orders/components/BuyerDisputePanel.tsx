'use client';

import { useState } from 'react';

import {
  attachDisputeEvidence,
  canRequestDisputeAppeal,
  type DisputeDecisionView,
  type DisputeIssueView,
  openDisputeEvidenceDownload,
  type ReturnView,
} from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  disputeControllerDetail,
  disputeControllerHandoverReturn,
  disputeControllerReply,
} from '@/shared/api/generated/disputes/disputes';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { FileText } from 'lucide-react';

import { BuyerDisputeConversation } from './BuyerDisputeConversation';
import {
  AppealDecisionDialog,
  BuyerReturnLabelDialog,
} from './BuyerDisputeDialogs';
import { BuyerDisputeFrame } from './BuyerDisputeFrame';
import { BuyerDisputeIssueSummary } from './BuyerDisputeIssueSummary';
import { BuyerDisputeReturn } from './BuyerDisputeReturn';
import { BuyerDisputeRuling } from './BuyerDisputeRuling';

interface BuyerDisputePanelProps {
  orderId: string;
  shopName: string;
  enabled: boolean;
  active: boolean;
  onUpdated?: () => Promise<unknown>;
}

export function BuyerDisputePanel({
  orderId,
  shopName,
  enabled,
  active,
  onUpdated,
}: BuyerDisputePanelProps) {
  const queryClient = useQueryClient();
  const [appealTarget, setAppealTarget] = useState<DisputeDecisionView | null>(
    null,
  );
  const [labelTarget, setLabelTarget] = useState<ReturnView | null>(null);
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
      const evidenceIds: string[] = [];
      for (const file of input.files) {
        const uploaded = await attachDisputeEvidence(orderId, file, ['ISSUE']);
        evidenceIds.push(uploaded.id);
      }
      return disputeControllerReply(input.issueId, {
        text: input.text.trim(),
        evidenceIds,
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

  const handleDownload = (evidenceId: string) => {
    setDownloadError('');
    void openDisputeEvidenceDownload(evidenceId, false).catch((err) => {
      setDownloadError(getApiErrorMessage(err));
    });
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
  if (!active && !detail && (!disputeQuery.isError || noCase)) return null;

  return (
    <BuyerDisputeFrame state={detail?.state} downloadError={downloadError}>
      {disputeQuery.isPending ? (
        <p role="status" className="text-rewear-muted text-sm">
          Loading dispute details…
        </p>
      ) : disputeQuery.isError ? (
        <div role="alert" className="space-y-2 text-sm">
          <p>Could not load dispute details for this order.</p>
          <button
            type="button"
            className="min-h-11 font-semibold underline"
            onClick={() => void disputeQuery.refetch()}
          >
            Retry
          </button>
        </div>
      ) : !detail || detail.issues.length === 0 ? (
        <p className="text-rewear-muted text-sm">
          No dispute issues have been opened for this order.
        </p>
      ) : (
        <div className="space-y-6">
          {detail.issues.map((issue: DisputeIssueView) => {
            const issueMessages = detail.messages.filter(
              (m) => m.issueId === issue.id,
            );
            const decision =
              detail.decisions.find((d) => d.issueId === issue.id) ?? null;
            const appeals = decision
              ? detail.appeals.filter((a) => a.decisionId === decision.id)
              : [];
            const returnCase = decision
              ? (detail.returns.find((r) => r.decisionId === decision.id) ??
                null)
              : null;
            const canAppeal =
              decision &&
              canRequestDisputeAppeal(
                issue.status,
                decision,
                appeals,
                'BUYER',
                renderedAt,
              );
            const issueEvidence = detail.evidence.filter((e) =>
              issue.evidenceIds.includes(e.id),
            );

            return (
              <article
                key={issue.id}
                className="border-rewear-border space-y-5 border-t pt-5 first:border-t-0 first:pt-0"
              >
                <BuyerDisputeIssueSummary issue={issue} caseId={detail.id} />

                {/* Submitted Evidence */}
                {issueEvidence.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-semibold">Submitted evidence</p>
                    <div className="flex flex-wrap gap-2">
                      {issueEvidence.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => void handleDownload(ev.id)}
                          className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-xs font-semibold"
                        >
                          <FileText size={14} />
                          <span>{ev.tags.join(', ') || 'Attachment'}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {decision && (
                  <BuyerDisputeRuling
                    decision={decision}
                    appeals={appeals}
                    canAppeal={Boolean(canAppeal)}
                    onAppeal={() => setAppealTarget(decision)}
                  />
                )}

                {returnCase && (
                  <BuyerDisputeReturn
                    returnCase={returnCase}
                    handoverPending={handoverMutation.isPending}
                    handoverError={handoverMutation.error}
                    onViewLabel={() => setLabelTarget(returnCase)}
                    onHandover={() => handoverMutation.mutate(returnCase.id)}
                  />
                )}

                <BuyerDisputeConversation
                  issueMessages={issueMessages}
                  canReply={issue.status === 'ACTIVE'}
                  replyOpen={replyIssueId === issue.id}
                  replyText={replyText}
                  replyError={replyError}
                  replyPending={replyMutation.isPending}
                  onToggleReply={() =>
                    setReplyIssueId(replyIssueId === issue.id ? null : issue.id)
                  }
                  onDownload={handleDownload}
                  onSubmitReply={() => submitReply(issue.id)}
                  onReplyTextChange={setReplyText}
                  onReplyFilesChange={setReplyFiles}
                />
              </article>
            );
          })}
        </div>
      )}

      {/* One-time Appeal / Reconsideration Dialog */}
      {appealTarget && (
        <AppealDecisionDialog
          orderId={orderId}
          decision={appealTarget}
          onClose={() => setAppealTarget(null)}
          onSubmitted={async () => {
            setAppealTarget(null);
            await refreshDispute();
          }}
        />
      )}

      {/* Return Label Dialog matching Figma 48:716 */}
      <BuyerReturnLabelDialog
        labelTarget={labelTarget}
        shopName={shopName}
        onClose={() => setLabelTarget(null)}
      />
    </BuyerDisputeFrame>
  );
}
