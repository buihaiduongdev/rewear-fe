'use client';

import {
  formatIctDateTime,
  RETURN_STATE_LABELS,
  shortId,
} from '@/modules/disputes/api';
import { DisputeEvidenceList } from '@/modules/disputes/components/DisputeEvidenceList';
import { DisputeIssueHeader } from '@/modules/disputes/components/DisputeIssueHeader';
import { DisputeMessageList } from '@/modules/disputes/components/DisputeMessageList';
import { DisputeReplyForm } from '@/modules/disputes/components/DisputeReplyForm';
import type { disputeControllerCaseDetail } from '@/shared/api/generated/disputes/disputes';
import { CopyButton } from '@/shared/components/ui/copy-button';
import { ChevronDown, PackageCheck } from 'lucide-react';

import { SellerReturnRulingCard } from './SellerReturnRulingCard';

type DisputeDetailData = Awaited<
  ReturnType<typeof disputeControllerCaseDetail>
>['data'];
type DisputeIssue = DisputeDetailData['issues'][number];

export function SellerReturnIssueCard({
  detail,
  issue,
  renderedAt,
  replyText,
  setReplyText,
  replyFiles,
  setReplyFiles,
  isReplying,
  onSubmitReply,
  appealReason,
  setAppealReason,
  isAppealing,
  onSubmitAppeal,
  isConfirmingReceipt,
  onConfirmReceipt,
  onOpenAcceptDispute,
  onDownload,
}: {
  detail: DisputeDetailData;
  issue: DisputeIssue;
  renderedAt: number;
  replyText: string;
  setReplyText: (value: string) => void;
  replyFiles: File[];
  setReplyFiles: (files: File[]) => void;
  isReplying: boolean;
  onSubmitReply: (orderId: string, issueId: string) => void;
  appealReason: string;
  setAppealReason: (value: string) => void;
  isAppealing: boolean;
  onSubmitAppeal: (decisionId: string) => void;
  isConfirmingReceipt: boolean;
  onConfirmReceipt: (returnId: string) => void;
  onOpenAcceptDispute: (issueId: string) => void;
  onDownload: (evidenceId: string) => void;
}) {
  const issueEvidence = detail.evidence.filter((e) =>
    issue.mediaIds.includes(e.id),
  );
  const messages = detail.messages.filter((m) => m.issueId === issue.id);
  const decision = detail.decisions.find((d) => d.issueId === issue.id);
  const appeals = decision
    ? detail.appeals.filter((a) => a.decisionId === decision.id)
    : [];
  const returnCase = decision
    ? detail.returns.find((r) => r.decisionId === decision.id)
    : undefined;
  const canConfirmReceipt =
    returnCase?.state === 'IN_TRANSIT' ||
    returnCase?.state === 'AWAITING_HANDOVER';

  return (
    <div className="divide-rewear-border divide-y">
      {/* Issue summary (left) + Buyer evidence (right) */}
      <div className="flex flex-col gap-5 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <DisputeIssueHeader issue={issue} inlineStatus />

          <details className="group text-xs">
            <summary className="text-rewear-muted hover:text-rewear-text inline-flex cursor-pointer list-none items-center gap-1 font-medium transition [&::-webkit-details-marker]:hidden">
              <span>Case details</span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className="transition-transform group-open:rotate-180"
              />
            </summary>
            <dl className="text-rewear-muted border-rewear-border mt-2 space-y-1.5 border-l pl-3">
              <div className="flex flex-wrap gap-x-2">
                <dt className="w-28 shrink-0">Case ID</dt>
                <dd className="text-rewear-text font-mono">
                  #{shortId(detail.id)}
                </dd>
              </div>
              <div className="flex flex-wrap gap-x-2">
                <dt className="w-28 shrink-0">Opened</dt>
                <dd className="text-rewear-text tabular-nums">
                  {formatIctDateTime(detail.createdAt)}
                </dd>
              </div>
              {issue.status === 'ACTIVE' && (
                <>
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="w-28 shrink-0">Seller reply by</dt>
                    <dd className="text-rewear-text tabular-nums">
                      {formatIctDateTime(issue.sellerRespondBy)}
                    </dd>
                  </div>
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="w-28 shrink-0">Admin review due</dt>
                    <dd
                      className={`tabular-nums ${
                        issue.reviewOverdue
                          ? 'font-semibold text-[#BA1A1A]'
                          : 'text-rewear-text'
                      }`}
                    >
                      {formatIctDateTime(issue.reviewDueAt)}
                      {issue.reviewOverdue ? ' (Overdue)' : ''}
                    </dd>
                  </div>
                </>
              )}
            </dl>
          </details>
        </div>

        {issueEvidence.length > 0 && (
          <div className="shrink-0 sm:max-w-[240px]">
            <DisputeEvidenceList
              orderId={detail.orderId}
              evidence={issueEvidence}
              title=""
              size="lg"
              onDownload={onDownload}
            />
          </div>
        )}
      </div>

      {/* Conversation Thread */}
      {messages.length > 0 && (
        <div className="space-y-2 py-5">
          <h4 className="text-sm font-semibold">Replies ({messages.length})</h4>
          <DisputeMessageList
            orderId={detail.orderId}
            messages={messages}
            evidence={detail.evidence}
            attachmentPrefix="Counter-evidence"
            onDownload={onDownload}
          />
        </div>
      )}

      {/* Quick Seller Accept & Response Form */}
      {issue.status === 'ACTIVE' && (
        <div className="space-y-4 py-5">
          <div className="border-rewear-border bg-rewear-soft/60 flex flex-wrap items-center justify-between gap-3 border p-4 text-xs">
            <div className="space-y-0.5">
              <p className="font-semibold">
                Agree with the buyer&apos;s claim?
              </p>
              <p className="text-rewear-muted">
                Accept now to refund 100% to the buyer&apos;s wallet immediately
                and close this case without admin review.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenAcceptDispute(issue.id)}
              className="bg-rewear-text text-rewear-surface min-h-10 shrink-0 cursor-pointer px-4 text-xs font-semibold transition hover:opacity-90"
            >
              Accept &amp; refund buyer
            </button>
          </div>

          <DisputeReplyForm
            idPrefix={`seller-dispute-reply-${issue.id}`}
            title="Submit seller response & counter-evidence"
            placeholder="Explain your packing record, disclosed flaws, or shipping details…"
            fileLabel="Counter-evidence photos/video (optional)"
            value={replyText}
            files={replyFiles}
            pending={isReplying}
            submitLabel="Send seller response"
            pendingLabel="Submitting…"
            submitClassName="bg-rewear-accent text-rewear-text"
            onChangeText={setReplyText}
            onChangeFiles={setReplyFiles}
            onSubmit={() => onSubmitReply(detail.orderId, issue.id)}
          />
        </div>
      )}

      {/* Ruling & Return Receipt Confirmation */}
      {decision && (
        <div className="pt-5">
          <SellerReturnRulingCard
            issueStatus={issue.status}
            decision={decision}
            appeals={appeals}
            renderedAt={renderedAt}
            appealReason={appealReason}
            setAppealReason={setAppealReason}
            isAppealing={isAppealing}
            onSubmitAppeal={onSubmitAppeal}
          />
        </div>
      )}

      {returnCase && (
        <div className="pt-5">
          <div className="border-rewear-border space-y-3 border p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-semibold">
                <PackageCheck size={16} />
                Return parcel · {RETURN_STATE_LABELS[returnCase.state]}
              </span>
              {returnCase.labelCode && (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                  <span>{returnCase.labelCode}</span>
                  <CopyButton
                    value={returnCase.labelCode}
                    label="return tracking code"
                  />
                  {returnCase.state !== 'READY' &&
                    returnCase.state !== 'EXPIRED' && (
                      <a
                        href={`/demo/shipper?code=${encodeURIComponent(returnCase.labelCode)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-rewear-muted hover:text-rewear-text font-semibold underline"
                      >
                        Simulate ↗
                      </a>
                    )}
                </span>
              )}
            </div>
            {returnCase.deliveredAt && (
              <p className="text-rewear-muted text-xs">
                Delivered to shop: {formatIctDateTime(returnCase.deliveredAt)}
              </p>
            )}
            {canConfirmReceipt && (
              <button
                type="button"
                disabled={isConfirmingReceipt}
                onClick={() => onConfirmReceipt(returnCase.id)}
                className="bg-rewear-text min-h-10 cursor-pointer px-4 text-xs font-semibold text-white disabled:opacity-50"
              >
                {isConfirmingReceipt
                  ? 'Confirming…'
                  : 'Confirm returned item received'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
