'use client';

import { CheckCircle2 } from 'lucide-react';

interface AdminReviewListingActionsProps {
  isPendingReview: boolean;
  canSuspend: boolean;
  hasModeration: boolean;
  isDetailPending: boolean;
  isDetailError: boolean;
  isModerating: boolean;
  isSuspending: boolean;
  busy: boolean;
  reason: string;
  onReasonChange: (value: string) => void;
  onRetryDetail: () => void;
  onApprove: () => void;
  onReject: () => void;
  onSuspend: () => void;
}

export function AdminReviewListingActions({
  isPendingReview,
  canSuspend,
  hasModeration,
  isDetailPending,
  isDetailError,
  isModerating,
  isSuspending,
  busy,
  reason,
  onReasonChange,
  onRetryDetail,
  onApprove,
  onReject,
  onSuspend,
}: AdminReviewListingActionsProps) {
  return (
    <>
      {isPendingReview && (
        <div className="border-rewear-border space-y-4 border-t pt-5">
          {isDetailPending ? (
            <p role="status" className="text-rewear-muted text-sm">
              Loading review version…
            </p>
          ) : isDetailError ? (
            <div role="alert" className="text-sm text-[#BA1A1A]">
              Could not load moderation state.{' '}
              <button
                type="button"
                onClick={onRetryDetail}
                className="font-semibold underline"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={onApprove}
                className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                {isModerating ? 'Submitting decision…' : 'Approve listing'}
              </button>

              <div className="space-y-2.5 pt-2">
                <label
                  htmlFor="moderation-rejection-reason"
                  className="text-rewear-text block text-sm font-semibold"
                >
                  Rejection reason
                </label>
                <textarea
                  id="moderation-rejection-reason"
                  rows={3}
                  maxLength={2000}
                  value={reason}
                  disabled={busy}
                  onChange={(event) => onReasonChange(event.target.value)}
                  placeholder="Explain clearly what the seller needs to fix before resubmitting..."
                  className="border-rewear-border bg-rewear-soft text-rewear-text placeholder:text-rewear-muted focus:border-rewear-text focus:bg-rewear-surface w-full rounded-[8px] border p-3 text-sm transition outline-none"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={onReject}
                  className="border-rewear-border flex h-12 w-full cursor-pointer items-center justify-center rounded-[8px] border text-sm font-semibold text-[#BA1A1A] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Reject listing
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {canSuspend && (
        <div className="border-rewear-border space-y-3 border-t pt-5">
          <label
            htmlFor="moderation-suspend-reason"
            className="text-rewear-text block text-sm font-semibold"
          >
            Suspend listing reason
          </label>
          <textarea
            id="moderation-suspend-reason"
            rows={2}
            maxLength={2000}
            value={reason}
            disabled={busy}
            onChange={(event) => onReasonChange(event.target.value)}
            placeholder="Enter the reason for suspending this listing"
            className="border-rewear-border bg-rewear-soft text-rewear-text placeholder:text-rewear-muted focus:border-rewear-text focus:bg-rewear-surface w-full rounded-[8px] border p-3 text-sm transition outline-none"
          />
          <button
            type="button"
            disabled={busy || !hasModeration}
            onClick={onSuspend}
            className="border-rewear-border flex h-11 w-full cursor-pointer items-center justify-center rounded-[8px] border text-sm font-semibold text-[#BA1A1A] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSuspending ? 'Suspending…' : 'Suspend listing'}
          </button>
        </div>
      )}
    </>
  );
}
