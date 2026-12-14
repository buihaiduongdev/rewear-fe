'use client';

import {
  DISPUTE_ISSUE_STATUS_LABELS,
  DISPUTE_KIND_LABELS,
  formatIctDateTime,
  RETURN_STATE_LABELS,
} from '@/modules/disputes/api';
import type { disputeControllerCaseDetail } from '@/shared/api/generated/disputes/disputes';
import { FileText, PackageCheck } from 'lucide-react';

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
    issue.evidenceIds.includes(e.id),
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
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{DISPUTE_KIND_LABELS[issue.kind]}</h3>
          {issue.productTitle && (
            <p className="text-sm font-medium">{issue.productTitle}</p>
          )}
          <p className="mt-1 text-sm leading-6">{issue.description}</p>
        </div>
        <span className="bg-rewear-soft rounded-lg px-2.5 py-1 text-xs font-semibold">
          {DISPUTE_ISSUE_STATUS_LABELS[issue.status]}
        </span>
      </div>

      {/* SLA Bar */}
      <div className="bg-rewear-soft grid gap-3 rounded-lg p-4 text-xs sm:grid-cols-2">
        <div>
          <span className="text-rewear-muted block font-semibold">
            Seller response SLA
          </span>
          <span className="mt-0.5 block font-mono">
            {formatIctDateTime(issue.sellerRespondBy)}
          </span>
        </div>
        <div>
          <span className="text-rewear-muted block font-semibold">
            Admin review due
          </span>
          <span
            className={`mt-0.5 block font-mono ${
              issue.reviewOverdue ? 'font-bold text-[#BA1A1A]' : ''
            }`}
          >
            {formatIctDateTime(issue.reviewDueAt)}
          </span>
        </div>
      </div>

      {/* Buyer Evidence */}
      <div className="space-y-2">
        <h4 className="text-sm font-semibold">
          Buyer evidence ({issueEvidence.length})
        </h4>
        {issueEvidence.length === 0 ? (
          <p className="text-rewear-muted text-xs">No files attached.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {issueEvidence.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onDownload(ev.id)}
                className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-xs font-semibold"
              >
                <FileText size={14} />
                {ev.tags.join(', ') || 'Evidence'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Conversation Thread */}
      {messages.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-semibold">Replies ({messages.length})</h4>
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="bg-rewear-soft space-y-1 rounded-lg p-3 text-sm"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">{msg.party}</span>
                <span className="text-rewear-muted font-mono">
                  {formatIctDateTime(msg.createdAt)}
                </span>
              </div>
              <p>{msg.text}</p>
              {msg.evidenceIds.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {msg.evidenceIds.map((evId, idx) => (
                    <button
                      key={evId}
                      type="button"
                      onClick={() => onDownload(evId)}
                      className="text-xs font-semibold underline"
                    >
                      Counter-evidence {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Seller Response Form */}
      {issue.status === 'ACTIVE' && (
        <form
          className="border-rewear-border space-y-3 rounded-lg border p-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitReply(detail.orderId, issue.id);
          }}
        >
          <h4 className="text-sm font-semibold">
            Submit seller response &amp; counter-evidence
          </h4>
          <textarea
            rows={3}
            required
            maxLength={2000}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Explain your packing record, disclosed flaws, or shipping details…"
            className="border-rewear-border w-full rounded-lg border p-2.5 text-sm"
          />
          <label className="grid gap-1 text-xs font-semibold">
            Counter-evidence photos/video (optional)
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
              onChange={(e) => setReplyFiles(Array.from(e.target.files ?? []))}
              className="font-normal"
            />
          </label>
          <button
            type="submit"
            disabled={isReplying || !replyText.trim()}
            className="bg-rewear-accent text-rewear-text min-h-11 rounded-lg px-5 text-sm font-semibold disabled:opacity-50"
          >
            {isReplying ? 'Submitting…' : 'Send seller response'}
          </button>
        </form>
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
              <span className="font-mono text-xs font-bold">
                {returnCase.labelCode}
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
