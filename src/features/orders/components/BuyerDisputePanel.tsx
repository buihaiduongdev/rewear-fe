'use client';

import {
  canRequestDisputeAppeal,
  type DisputeIssueView,
} from '@/modules/disputes/api';
import { FileText } from 'lucide-react';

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
    setReplyFiles,
    replyError,
    replyPending,
    handoverPending,
    handoverError,
    handoverReturn,
    downloadError,
    renderedAt,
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
              issue.evidenceIds.includes(e.id),
            );

            return (
              <article
                key={issue.id}
                className="border-rewear-border space-y-5 border-t pt-5 first:border-t-0 first:pt-0"
              >
                <BuyerDisputeIssueSummary issue={issue} caseId={detail.id} />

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
                    handoverPending={handoverPending}
                    handoverError={handoverError}
                    onViewLabel={() => setLabelTarget(returnCase)}
                    onHandover={() => handoverReturn(returnCase.id)}
                  />
                )}

                <BuyerDisputeConversation
                  issueMessages={issueMessages}
                  canReply={issue.status === 'ACTIVE'}
                  replyOpen={replyIssueId === issue.id}
                  replyText={replyText}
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
    </BuyerDisputeFrame>
  );
}
