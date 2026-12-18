'use client';

import { PrivateImageLightboxDialog } from '@/shared/components/ui/private-receipt-preview';

import {
  canRequestDisputeAppeal,
  type DisputeIssueView,
} from '@/modules/disputes/api';
import { DisputeEvidenceList } from '@/modules/disputes/components/DisputeEvidenceList';

import { useBuyerDisputePanel } from '../hooks/use-buyer-dispute-panel';
import { AppealDecisionDialog } from './AppealDecisionDialog';
import { BuyerDisputeConversation } from './BuyerDisputeConversation';
import { BuyerReturnLabelDialog } from './BuyerDisputeDialogs';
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
  const {
    detail,
    isHidden,
    isPending,
    isError,
    retryDispute,
    refreshDispute,
    appealTarget,
    setAppealTarget,
    labelTarget,
    setLabelTarget,
    replyIssueId,
    setReplyIssueId,
    replyText,
    setReplyText,
    replyFiles,
    setReplyFiles,
    replyError,
    replyPending,
    handoverPending,
    handoverError,
    handoverReturn,
    downloadError,
    renderedAt,
    evidencePreviewUrl,
    closeEvidencePreview,
    handleDownload,
    submitReply,
  } = useBuyerDisputePanel({ orderId, enabled, active, onUpdated });

  if (isHidden) return null;

  return (
    <BuyerDisputeFrame state={detail?.state} downloadError={downloadError}>
      {isPending ? (
        <p role="status" className="text-rewear-muted text-sm">
          Loading dispute details…
        </p>
      ) : isError ? (
        <div role="alert" className="space-y-2 text-sm">
          <p>Could not load dispute details for this order.</p>
          <button
            type="button"
            className="min-h-11 font-semibold underline"
            onClick={retryDispute}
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
              issue.mediaIds.includes(e.id),
            );

            return (
              <article
                key={issue.id}
                className="border-rewear-border space-y-5 border-t pt-5 first:border-t-0 first:pt-0"
              >
                <BuyerDisputeIssueSummary issue={issue} caseId={detail.id} />

                <DisputeEvidenceList
                  orderId={orderId}
                  evidence={issueEvidence}
                  onDownload={(mediaId) => void handleDownload(mediaId)}
                />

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
                    handoverPending={handoverPending}
                    handoverError={handoverError}
                    onViewLabel={() => setLabelTarget(returnCase)}
                    onHandover={() => handoverReturn(returnCase.id)}
                  />
                )}

                <BuyerDisputeConversation
                  orderId={orderId}
                  issueMessages={issueMessages}
                  evidence={detail.evidence}
                  canReply={issue.status === 'ACTIVE'}
                  replyOpen={replyIssueId === issue.id}
                  replyText={replyText}
                  replyFiles={replyFiles}
                  replyError={replyError}
                  replyPending={replyPending}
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

      <BuyerReturnLabelDialog
        labelTarget={labelTarget}
        shopName={shopName}
        onClose={() => setLabelTarget(null)}
      />

      <PrivateImageLightboxDialog
        url={evidencePreviewUrl}
        title="Dispute evidence"
        description="Private dispute evidence image"
        onClose={closeEvidencePreview}
      />
    </BuyerDisputeFrame>
  );
}
