'use client';

import {
  canRequestDisputeAppeal,
  type DisputeIssueView,
} from '@/modules/disputes/api';
import { DisputeConversationSection } from '@/modules/disputes/components/DisputeConversationSection';
import { DisputeEvidenceList } from '@/modules/disputes/components/DisputeEvidenceList';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { PrivateImageLightboxDialog } from '@/shared/components/ui/private-receipt-preview';

import { useBuyerDisputePanel } from '../hooks/use-buyer-dispute-panel';
import { AppealDecisionDialog } from './AppealDecisionDialog';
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
    withdrawTarget,
    setWithdrawTarget,
    withdrawReason,
    setWithdrawReason,
    withdrawPending,
    withdrawError,
    confirmWithdraw,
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

  const activeIssue =
    detail?.issues.length === 1 && detail.issues[0]?.status === 'ACTIVE'
      ? detail.issues[0]
      : null;

  return (
    <BuyerDisputeFrame
      state={detail?.state}
      downloadError={downloadError}
      headerAction={
        activeIssue ? (
          <button
            type="button"
            onClick={() => setWithdrawTarget(activeIssue)}
            className="h-8 cursor-pointer border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition hover:border-red-400 hover:bg-red-50"
          >
            Withdraw dispute
          </button>
        ) : undefined
      }
    >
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
                className="border-rewear-border divide-rewear-border divide-y border-t pt-5 first:border-t-0 first:pt-0"
              >
                <div className="flex flex-col gap-5 pb-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <BuyerDisputeIssueSummary
                      issue={issue}
                      caseId={detail.id}
                      paymentMethod={
                        (detail as { paymentMethod?: string }).paymentMethod
                      }
                      action={
                        !activeIssue && issue.status === 'ACTIVE' ? (
                          <button
                            type="button"
                            onClick={() => setWithdrawTarget(issue)}
                            className="h-7 cursor-pointer border border-red-200 bg-white px-2.5 text-xs font-semibold text-red-700 transition hover:border-red-400 hover:bg-red-50"
                          >
                            Withdraw dispute
                          </button>
                        ) : undefined
                      }
                    />
                  </div>
                  {issueEvidence.length > 0 && (
                    <div className="shrink-0 sm:max-w-[260px]">
                      <DisputeEvidenceList
                        orderId={orderId}
                        evidence={issueEvidence}
                        title=""
                        size="lg"
                        onDownload={(mediaId) => void handleDownload(mediaId)}
                      />
                    </div>
                  )}
                </div>

                {decision && (
                  <div className="py-5">
                    <BuyerDisputeRuling
                      decision={decision}
                      appeals={appeals}
                      canAppeal={Boolean(canAppeal)}
                      onAppeal={() => setAppealTarget(decision)}
                    />
                  </div>
                )}

                {returnCase && (
                  <div className="py-5">
                    <BuyerDisputeReturn
                      returnCase={returnCase}
                      handoverPending={handoverPending}
                      handoverError={handoverError}
                      onViewLabel={() => setLabelTarget(returnCase)}
                      onHandover={() => handoverReturn(returnCase.id)}
                    />
                  </div>
                )}

                <div className="pt-5">
                  <DisputeConversationSection
                    orderId={orderId}
                    messages={issueMessages}
                    evidence={detail.evidence}
                    canReply={issue.status === 'ACTIVE'}
                    replyOpen={replyIssueId === issue.id}
                    idPrefix={`buyer-dispute-reply-${issue.id}`}
                    noteLabel="Additional note"
                    placeholder="Share any clarification or follow-up details for the reviewer…"
                    replyText={replyText}
                    replyFiles={replyFiles}
                    replyError={replyError}
                    replyPending={replyPending}
                    onToggleReply={() =>
                      setReplyIssueId(
                        replyIssueId === issue.id ? null : issue.id,
                      )
                    }
                    onDownload={handleDownload}
                    onSubmitReply={() => submitReply(issue.id)}
                    onReplyTextChange={setReplyText}
                    onReplyFilesChange={setReplyFiles}
                  />
                </div>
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

      <Dialog
        open={Boolean(withdrawTarget)}
        onOpenChange={(open) => {
          if (!open && !withdrawPending) {
            setWithdrawTarget(null);
            setWithdrawReason('');
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Withdraw this dispute?</DialogTitle>
            <DialogDescription>
              This closes your dispute immediately and returns the order to its
              previous status. Once withdrawn, it cannot be reopened.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label
                htmlFor="withdraw-dispute-reason"
                className="text-xs font-semibold"
              >
                Reason (optional)
              </label>
              <input
                id="withdraw-dispute-reason"
                type="text"
                value={withdrawReason}
                onChange={(e) => setWithdrawReason(e.target.value)}
                placeholder="e.g. Opened by mistake, resolved with seller"
                maxLength={1000}
                className="border-rewear-border bg-rewear-surface focus:border-rewear-text min-h-10 w-full border px-3 text-sm outline-none"
              />
            </div>
            {withdrawError && (
              <p role="alert" className="text-xs text-[#BA1A1A]">
                {withdrawError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={withdrawPending}
                onClick={() => {
                  setWithdrawTarget(null);
                  setWithdrawReason('');
                }}
                className="border-rewear-border min-h-10 cursor-pointer border px-4 text-xs font-semibold disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={withdrawPending}
                onClick={confirmWithdraw}
                className="bg-rewear-text text-rewear-surface min-h-10 cursor-pointer px-4 text-xs font-semibold disabled:opacity-50"
              >
                {withdrawPending ? 'Withdrawing…' : 'Confirm withdraw'}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <PrivateImageLightboxDialog
        url={evidencePreviewUrl}
        title="Dispute evidence"
        description="Private dispute evidence image"
        onClose={closeEvidencePreview}
      />
    </BuyerDisputeFrame>
  );
}
