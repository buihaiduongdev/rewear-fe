'use client';

import {
  formatIctDateTime,
  RETURN_STATE_LABELS,
} from '@/modules/disputes/api';
import { DisputeEvidenceList } from '@/modules/disputes/components/DisputeEvidenceList';
import { DisputeIssueHeader } from '@/modules/disputes/components/DisputeIssueHeader';
import { DisputeMessageList } from '@/modules/disputes/components/DisputeMessageList';
import { DisputeReplyForm } from '@/modules/disputes/components/DisputeReplyForm';
import type { disputeControllerCaseDetail } from '@/shared/api/generated/disputes/disputes';
import { PackageCheck } from 'lucide-react';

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
    <div className="space-y-5">
      <DisputeIssueHeader issue={issue} />

      {/* Deadlines */}
      <div className="border-rewear-border bg-rewear-soft grid gap-3 border p-4 text-xs sm:grid-cols-2">
        <div>
          <span className="text-rewear-muted block font-semibold">
            Seller response due
          </span>
          <span className="mt-0.5 block">
            {formatIctDateTime(issue.sellerRespondBy)}
          </span>
        </div>
        <div>
          <span className="text-rewear-muted block font-semibold">
            Admin review due
          </span>
          <span
            className={`mt-0.5 block ${
              issue.reviewOverdue ? 'font-bold text-[#BA1A1A]' : ''
            }`}
          >
            {formatIctDateTime(issue.reviewDueAt)}
          </span>
        </div>
      </div>

      {/* Buyer Evidence */}
      {issueEvidence.length === 0 ? (
        <div className="space-y-2">
          <h4 className="text-sm font-semibold">Buyer evidence (0)</h4>
          <p className="text-rewear-muted text-xs">No files attached.</p>
        </div>
      ) : (
        <DisputeEvidenceList
          orderId={detail.orderId}
          evidence={issueEvidence}
          title={`Buyer evidence (${issueEvidence.length})`}
          onDownload={onDownload}
        />
      )}

      {/* Conversation Thread */}
      {messages.length > 0 && (
        <div className="space-y-2">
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

      {/* Seller Response Form */}
      {issue.status === 'ACTIVE' && (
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
      )}

      {/* Ruling & Return Receipt Confirmation */}
      {decision && (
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
      )}

      {returnCase && (
        <div className="border-rewear-border space-y-3 rounded-lg border p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-semibold">
              <PackageCheck size={16} />
              Return parcel · {RETURN_STATE_LABELS[returnCase.state]}
            </span>
            {returnCase.labelCode && (
              <span className="text-xs font-bold">{returnCase.labelCode}</span>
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
              className="bg-rewear-text min-h-11 rounded-lg px-4 text-sm font-semibold text-white disabled:opacity-50"
            >
              {isConfirmingReceipt
                ? 'Confirming…'
                : 'Confirm returned item received'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
